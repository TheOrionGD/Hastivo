import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.modules.text_to_sign import translate_text_to_sign
from app.modules.kinematics import validate_kinematics, generate_token_kinematics


class TestKinematicsEngine(unittest.TestCase):
    def test_resolved_word_and_fingerspelling(self):
        res = translate_text_to_sign("come ab", dialect="standard")
        self.assertTrue(res["success"])
        seq = res["animationSequence"]
        self.assertEqual(seq[0]["gloss"], "COME")
        self.assertEqual(seq[0]["kinematics"]["status"], "resolved")
        self.assertEqual(seq[0]["kinematics"]["sourceTier"], "word_trajectory")
        self.assertGreater(len(seq[0]["kinematics"]["keyframes"]), 0)
        self.assertTrue(validate_kinematics(seq[0]["kinematics"])["valid"])

        # 'ab' falls back to fingerspelling CHAR_A, CHAR_B
        self.assertEqual(seq[1]["kinematics"]["status"], "resolved")
        self.assertEqual(seq[1]["kinematics"]["sourceTier"], "fingerspelling_letter")
        self.assertEqual(seq[2]["kinematics"]["status"], "resolved")

    def test_unresolved_gloss_is_explicit(self):
        kin = generate_token_kinematics({"gloss": "NONEXISTENT_GLOSS_999", "durationMs": 800})
        self.assertEqual(kin["status"], "unresolved")
        self.assertEqual(kin["keyframes"], [])
        self.assertFalse(kin["mechanicalValidation"]["valid"])

    def test_standard_inputs_backward_compatible(self):
        for text in ["water", "tomorrow", "when", "water food train"]:
            res = translate_text_to_sign(text, dialect="standard")
            self.assertTrue(res["success"])
            self.assertIn("animationSequence", res)
            self.assertIn("kinematicsMeta", res)
            for item in res["animationSequence"]:
                self.assertIn("kinematics", item)
                self.assertIn(item["kinematics"]["status"], ("resolved", "unresolved"))


if __name__ == "__main__":
    unittest.main()
