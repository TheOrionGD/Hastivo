import pytest
import numpy as np
from app.modules.hand_tracker import HandTracker, LANDMARK_NAMES
from app.modules.gesture_classifier import classify_hand_gesture, classify_hands_ml, get_classifier_status
from app.modules.visualizer import draw_hand_skeleton_and_labels


def generate_mock_hand_landmarks(all_open=True):
    landmarks = []
    for i in range(21):
        landmarks.append({
            "id": i,
            "name": LANDMARK_NAMES[i],
            "x": 0.5 + (i * 0.01),
            "y": 0.7 - (0.3 if (i in [4, 8, 12, 16, 20] and all_open) else 0.1),
            "z": 0.0,
        })
    return landmarks


def test_hand_tracker_finger_extensions():
    tracker = HandTracker()
    open_landmarks = generate_mock_hand_landmarks(all_open=True)
    extensions = tracker.calculate_finger_extensions(open_landmarks)
    assert isinstance(extensions, dict)
    assert "index" in extensions
    assert "thumb" in extensions


def test_ml_classifier_loaded_and_rejects_degenerate_landmarks():
    status = get_classifier_status()
    assert status["modelLoaded"] is True
    assert status["numClasses"] == 35

    degenerate = [{"id": i, "x": 0.0, "y": 0.0, "z": 0.0} for i in range(21)]
    res = classify_hand_gesture(degenerate)
    assert res["label"] == "INVALID_LANDMARKS"
    assert res["confidence"] == 0.0


def test_ml_classifier_real_isl_sample_end_to_end():
    from app.modules import isl_dataset_service
    import base64
    import cv2

    sample = isl_dataset_service.get_class_sample("A")
    assert sample is not None
    raw = base64.b64decode(sample["sampleImageBase64"].split(",", 1)[1])
    arr = np.frombuffer(raw, dtype=np.uint8)
    bgr = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)

    tracker = HandTracker(min_detection_confidence=0.45)
    hands = tracker.process_rgb_image(rgb)
    assert len(hands) >= 1
    res = classify_hands_ml(hands)
    assert res["modelLoaded"] is True
    assert res["confidence"] > 0.0
    assert res["label"] != "MODEL_UNAVAILABLE"


def test_visualizer_rendering():
    dummy_img = np.zeros((480, 640, 3), dtype=np.uint8)
    hand_data = {
        "landmarks": generate_mock_hand_landmarks(all_open=True),
        "boundingBox": {"minX": 0.3, "minY": 0.2, "maxX": 0.7, "maxY": 0.8},
    }
    gesture = {"label": "NAMASTE", "confidence": 0.95}
    annotated = draw_hand_skeleton_and_labels(dummy_img, hand_data, gesture)
    assert annotated.shape == (480, 640, 3)
    assert np.any(annotated > 0)


def test_api_health_and_classify_landmarks_endpoint():
    from starlette.testclient import TestClient
    from app.main import app

    client = TestClient(app)
    health_res = client.get("/health")
    assert health_res.status_code == 200
    health_data = health_res.json()
    assert health_data["staticClassifierLoaded"] is True
    assert health_data["continuousModelLoaded"] is True
    assert health_data["continuousRecognitionPipeline"] == "ONLINE"

    mock_lms = [{"id": i, "x": 0.5 + i * 0.01, "y": 0.5 - (0.3 if i in [4, 8, 12, 16, 20] else 0.1), "z": 0.0} for i in range(21)]
    payload = {
        "sessionId": "test-session-001",
        "landmarks": mock_lms,
        "handedness": "Right"
    }
    response = client.post("/api/v1/vision/classify-landmarks", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "processed"
    assert len(data["recognizedSigns"]) > 0
    assert data["sessionId"] == "test-session-001"


def test_isl_dataset_service():
    from app.modules import isl_dataset_service

    status = isl_dataset_service.get_dataset_status()
    assert status["totalClasses"] == 35
    classes = isl_dataset_service.get_all_classes()
    assert len(classes) == 35
    if status.get("isAvailable"):
        assert status["totalSamples"] == 42745


def test_api_dataset_endpoints():
    from starlette.testclient import TestClient
    from app.main import app

    client = TestClient(app)
    res_info = client.get("/api/v1/vision/dataset/info")
    assert res_info.status_code == 200
    assert res_info.json()["totalClasses"] == 35
    res_classes = client.get("/api/v1/vision/dataset/classes")
    assert res_classes.status_code == 200
    assert res_classes.json()["count"] == 35


def test_continuous_recognizer_validation_and_zero_landmark_rejection():
    import numpy as np
    from app.modules.continuous_recognition import ContinuousSignRecognizer

    rec = ContinuousSignRecognizer(window_size=10, stride=5, confidence_threshold=0.7)
    assert rec.weights_loaded is True

    # Invalid / NaN frame rejection
    bad_none = rec.add_frame(None)
    assert bad_none["detected"] is False
    assert bad_none["status"] == "INVALID_FRAME_INPUT"

    bad_nan = rec.add_frame(np.full((rec.input_dim,), np.nan, dtype=np.float32))
    assert bad_nan["detected"] is False
    assert bad_nan["status"] == "INVALID_FRAME_INPUT"

    # Zero-landmark window rejection
    for _ in range(10):
        out = rec.add_frame(np.zeros((rec.input_dim,), dtype=np.float32))
    assert out is not None
    assert out["detected"] is False
    assert out["status"] == "NO_HAND_LANDMARKS"

    # Sequence validation: empty, NaN, and wrong-dim must raise ValueError
    with pytest.raises(ValueError, match="INVALID_SEQUENCE_INPUT"):
        rec.process_continuous_sequence([])
    with pytest.raises(ValueError, match="INVALID_SEQUENCE_INPUT"):
        rec.process_continuous_sequence([[float("nan")] * rec.input_dim for _ in range(12)])
    with pytest.raises(ValueError, match="INVALID_SEQUENCE_INPUT"):
        rec.process_continuous_sequence([[0.1] * 10 for _ in range(12)])

    # Reset clears buffer
    rec.reset()
    assert len(rec.buffer) == 0


def test_api_continuous_sequence_rejects_invalid_input():
    from starlette.testclient import TestClient
    from app.main import app

    client = TestClient(app)
    res = client.post("/api/v1/vision/continuous-sequence", json={"frameLandmarks": []})
    assert res.status_code == 422
