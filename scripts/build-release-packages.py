import os
import sys
import shutil
import subprocess
import zipfile

ROOT_DIR = r"P:\Hastivo"
RELEASE_DIR = os.path.join(ROOT_DIR, "release")
WIN_UNPACKED = os.path.join(RELEASE_DIR, "win-unpacked")

def zip_folder(folder_path, output_zip_path):
    print(f"Zipping {folder_path} -> {output_zip_path}...")
    with zipfile.ZipFile(output_zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(folder_path):
            for file in files:
                file_path = os.path.join(root, file)
                arcname = os.path.relpath(file_path, folder_path)
                zipf.write(file_path, arcname)
    size_mb = os.path.getsize(output_zip_path) / (1024 * 1024)
    print(f"[ZIP SUCCESS] {output_zip_path} ({size_mb:.2f} MB)")

def main():
    print("================================================================")
    print("  HASTIVO v2.3.2 - WINDOWS DESKTOP RELEASE PIPELINE")
    print("  Publisher: TheOrionGD Technologies")
    print("================================================================\n")

    os.makedirs(RELEASE_DIR, exist_ok=True)

    # 1. Package Windows unpacked directory
    print("[1/4] Running electron-builder --win --dir...")
    subprocess.run(["npx", "electron-builder", "--win", "--dir", "-c.win.target=dir"], cwd=ROOT_DIR, check=True)

    # 2. Package NSIS installer
    print("\n[2/4] Running electron-builder --win nsis...")
    subprocess.run(["npx", "electron-builder", "--win", "nsis"], cwd=ROOT_DIR, check=True)

    # 3. Create HastivoPortable-2.3.2-x64.zip
    print("\n[3/4] Creating Portable ZIP...")
    portable_zip = os.path.join(RELEASE_DIR, "HastivoPortable-2.3.2-x64.zip")
    zip_folder(WIN_UNPACKED, portable_zip)

    # 4. Create HastivoWindows-2.3.2-x64.zip
    print("\n[4/4] Creating Standard Application ZIP...")
    standard_temp = os.path.join(RELEASE_DIR, "HastivoWindows-2.3.2-x64")
    if os.path.exists(standard_temp):
        shutil.rmtree(standard_temp)
    shutil.copytree(WIN_UNPACKED, standard_temp)

    # Copy documentation into standard bundle
    docs = ['README.md', 'ELECTRON_SETUP.md', 'WINDOWS_BUILD.md', 'LICENSING.md', 'RELEASE_NOTES.md']
    for doc in docs:
        src = os.path.join(ROOT_DIR, doc)
        if os.path.exists(src):
            shutil.copy2(src, os.path.join(standard_temp, doc))

    standard_zip = os.path.join(RELEASE_DIR, "HastivoWindows-2.3.2-x64.zip")
    zip_folder(standard_temp, standard_zip)
    shutil.rmtree(standard_temp)

    # Copy release notes to release/release-notes.md
    if os.path.exists(os.path.join(ROOT_DIR, "RELEASE_NOTES.md")):
        shutil.copy2(os.path.join(ROOT_DIR, "RELEASE_NOTES.md"), os.path.join(RELEASE_DIR, "release-notes.md"))

    print("\n================================================================")
    print("  ALL RELEASE ARTIFACTS GENERATED SUCCESSFULLY")
    print("================================================================")
    for f in os.listdir(RELEASE_DIR):
        fp = os.path.join(RELEASE_DIR, f)
        if os.path.isfile(fp):
            mb = os.path.getsize(fp) / (1024 * 1024)
            print(f"  - release/{f} ({mb:.2f} MB)")

if __name__ == "__main__":
    main()
