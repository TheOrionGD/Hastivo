# Run after ISL-CSLTR manual download completes into data/isl/sentence/raw/isl_csltr/
$ErrorActionPreference = "Stop"
python -u P:\Hastivo\ml\isl_pipeline\ingest_isl_csltr.py
pytest P:\Hastivo\ml\tests\test_sentence_pipeline.py -v
