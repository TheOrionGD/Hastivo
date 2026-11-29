"""
Python AI Translation Service Test Suite (STLC Phase 3/5)
Tests: text_to_sign, sign_to_text, vocabulary glosses, and dialect fallback
Verified against actual engine contracts:
- text_to_sign returns {'islGlossSequence', 'animationSequence', 'success'}
- sign_to_text returns {'synthesizedSentence', 'rawGlosses', 'status'}
"""
import sys
import os
import unittest

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
MODELS_DIR = os.path.join(ROOT_DIR, 'models')
if MODELS_DIR not in sys.path:
    sys.path.insert(0, MODELS_DIR)

from app.modules.text_to_sign import translate_text_to_sign
from app.modules.sign_to_text import process_sign_to_text

class TestAiTranslationSuite(unittest.TestCase):

    def test_tc_trn_01_text_to_sign_basic(self):
        """TC-TRN-01: Translate simple text to ISL signs"""
        result = translate_text_to_sign("Hello", dialect="standard")
        self.assertIsInstance(result, dict)
        self.assertTrue(result.get("success", False))
        self.assertIn("islGlossSequence", result)
        self.assertIn("animationSequence", result)
        self.assertIn("HELLO", result["islGlossSequence"])
        self.assertTrue(len(result["animationSequence"]) > 0)

    def test_tc_trn_02_text_to_sign_dialect_fallback(self):
        """TC-TRN-02: Graceful fallback for non-standard dialect"""
        result = translate_text_to_sign("Thank you", dialect="non_existent_dialect_123")
        self.assertIsInstance(result, dict)
        self.assertTrue(result.get("success", False))
        self.assertIn("islGlossSequence", result)
        self.assertIn("THANK", result["islGlossSequence"])

    def test_tc_trn_03_text_to_sign_empty_string(self):
        """TC-TRN-03: Empty string boundary handling raises ValueError"""
        with self.assertRaises(ValueError):
            translate_text_to_sign("", dialect="standard")

    def test_tc_trn_04_sign_to_text_basic(self):
        """TC-TRN-04: Sign tokens to English sentence"""
        signs = [{"gloss": "HELLO"}, {"gloss": "FRIEND"}]
        result = process_sign_to_text(signs)
        self.assertIsInstance(result, dict)
        self.assertTrue(result.get("success", False))
        self.assertIn("synthesizedSentence", result)
        self.assertEqual(result["synthesizedSentence"], "Hello, my friend!")

    def test_tc_trn_05_sign_to_text_empty(self):
        """TC-TRN-05: Empty sign list handling"""
        result = process_sign_to_text([])
        self.assertIsInstance(result, dict)
        self.assertTrue(result.get("success", False))
        self.assertIn("synthesizedSentence", result)
        self.assertEqual(result["synthesizedSentence"], "")
        self.assertEqual(result["status"], "empty_input")

if __name__ == "__main__":
    unittest.main()
