"""
Python Computer Vision & Gesture Recognition Test Suite (STLC Phase 3/5)
Tests: HandTracker 21-landmarks calculation and GestureClassifier for ISL
Verified against actual engine contracts:
- classify_hand_gesture returns {'label', 'confidence', 'category', 'description'}
"""
import sys
import os
import unittest

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
IMAGES_DIR = os.path.join(ROOT_DIR, 'images')
if IMAGES_DIR not in sys.path:
    sys.path.insert(0, IMAGES_DIR)

from app.modules.hand_tracker import HandTracker
from app.modules.gesture_classifier import classify_hand_gesture

class TestComputerVisionSuite(unittest.TestCase):

    def setUp(self):
        self.tracker = HandTracker()
        # Synthetic 21 landmarks representing an upright open hand (all fingers extended)
        self.open_hand_landmarks = [
            {"x": 0.5, "y": 0.9, "z": 0.0},  # 0: Wrist
            {"x": 0.45, "y": 0.85, "z": 0.0}, # 1: Thumb CMC
            {"x": 0.40, "y": 0.80, "z": 0.0}, # 2: Thumb MCP
            {"x": 0.35, "y": 0.75, "z": 0.0}, # 3: Thumb IP
            {"x": 0.30, "y": 0.70, "z": 0.0}, # 4: Thumb TIP (extended)
            {"x": 0.45, "y": 0.70, "z": 0.0}, # 5: Index MCP
            {"x": 0.45, "y": 0.60, "z": 0.0}, # 6: Index PIP
            {"x": 0.45, "y": 0.50, "z": 0.0}, # 7: Index DIP
            {"x": 0.45, "y": 0.40, "z": 0.0}, # 8: Index TIP (extended up)
            {"x": 0.50, "y": 0.70, "z": 0.0}, # 9: Middle MCP
            {"x": 0.50, "y": 0.60, "z": 0.0}, # 10: Middle PIP
            {"x": 0.50, "y": 0.50, "z": 0.0}, # 11: Middle DIP
            {"x": 0.50, "y": 0.38, "z": 0.0}, # 12: Middle TIP (extended up)
            {"x": 0.55, "y": 0.70, "z": 0.0}, # 13: Ring MCP
            {"x": 0.55, "y": 0.60, "z": 0.0}, # 14: Ring PIP
            {"x": 0.55, "y": 0.50, "z": 0.0}, # 15: Ring DIP
            {"x": 0.55, "y": 0.40, "z": 0.0}, # 16: Ring TIP (extended up)
            {"x": 0.60, "y": 0.75, "z": 0.0}, # 17: Pinky MCP
            {"x": 0.60, "y": 0.65, "z": 0.0}, # 18: Pinky PIP
            {"x": 0.60, "y": 0.55, "z": 0.0}, # 19: Pinky DIP
            {"x": 0.60, "y": 0.45, "z": 0.0}, # 20: Pinky TIP (extended up)
        ]

    def test_tc_vis_01_finger_extension_open_hand(self):
        """TC-VIS-01: Calculate finger extensions for open hand"""
        extensions = self.tracker.calculate_finger_extensions(self.open_hand_landmarks)
        self.assertIsInstance(extensions, dict)
        self.assertIn("index", extensions)
        self.assertIn("middle", extensions)
        self.assertTrue(extensions["index"])
        self.assertTrue(extensions["middle"])

    def test_tc_vis_02_gesture_classification_open_hand(self):
        """TC-VIS-02: Classify open hand gesture"""
        extensions = self.tracker.calculate_finger_extensions(self.open_hand_landmarks)
        result = classify_hand_gesture(self.open_hand_landmarks, extensions)
        self.assertIsInstance(result, dict)
        self.assertIn("label", result)
        self.assertIn("confidence", result)
        self.assertEqual(result["label"], "HELLO")
        self.assertGreaterEqual(result["confidence"], 0.8)

    def test_tc_vis_03_malformed_landmarks_graceful(self):
        """TC-VIS-03: Boundary handling for truncated landmarks"""
        malformed = [{"x": 0.5, "y": 0.5}] * 5 # Only 5 points instead of 21
        extensions = self.tracker.calculate_finger_extensions(malformed)
        self.assertIsInstance(extensions, dict)
        result = classify_hand_gesture(malformed, extensions)
        self.assertIsInstance(result, dict)
        self.assertIn("label", result)

if __name__ == "__main__":
    unittest.main()
