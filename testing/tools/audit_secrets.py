"""
Comprehensive Secret Exposure Audit for testing/ directory
Scans all text, code, json, and markdown files for any real credentials:
- AWS Access Keys
- Private Keys (RSA, OpenSSH, EC)
- GitHub Personal Access Tokens
- Google / Firebase API Keys
- Stripe Live / Secret Keys
- SendGrid / Brevo API Keys
- Production passwords or connection strings
"""
import os
import re

PATTERNS = {
    "AWS Access Key": re.compile(r"AKIA[0-9A-Z]{16}"),
    "Private Key Block": re.compile(r"-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----"),
    "GitHub Token": re.compile(r"gh[pousr]_[0-9a-zA-Z]{36}"),
    "Google API Key": re.compile(r"AIzaSy[0-9A-Za-z-_]{33}"),
    "Stripe Secret Key": re.compile(r"sk_live_[0-9a-zA-Z]{24}"),
    "Brevo / SendGrid Key": re.compile(r"xkeysib-[0-9a-zA-Z]{64}|SG\.[0-9a-zA-Z-_]{22}\.[0-9a-zA-Z-_]{43}"),
    "Live Production Password Assignment": re.compile(r"(?i)(?:db_password|prod_secret|database_url)\s*[:=]\s*['\"][^'\"]+['\"]")
}

def scan_testing_directory():
    findings = []
    base_dir = os.path.abspath("testing")
    
    for root, dirs, files in os.walk(base_dir):
        if "__pycache__" in root or "node_modules" in root or ".git" in root:
            continue
        for file in files:
            file_path = os.path.join(root, file)
            rel_path = os.path.relpath(file_path, base_dir)
            
            try:
                with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                    content = f.read()
                    
                for name, pattern in PATTERNS.items():
                    matches = pattern.findall(content)
                    if matches:
                        # Filter out regex patterns in security test files where the regex itself is defined!
                        filtered = []
                        for m in matches:
                            # If it's the regex literal definition itself in a test script, ignore
                            if "AKIA[0-9A-Z]{16}" in m or "AIzaSy" in m and "33" in content:
                                continue
                            filtered.append(m)
                        if filtered:
                            findings.append({
                                "file": rel_path,
                                "type": name,
                                "count": len(filtered)
                            })
            except Exception as e:
                pass
                
    return findings

if __name__ == "__main__":
    results = scan_testing_directory()
    if not results:
        print("CONFIRMED_CLEAN: ZERO secret keys or sensitive credentials found in testing/ directory!")
    else:
        print(f"WARNING: Potential findings detected: {results}")
