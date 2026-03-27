import os
import shutil

root = 'C:\Users\knjen\OneDrive\Documents\CivicSync\CivicSync'
for f in os.listdir(root):
    if '\\' in f:
        old_path = os.path.join(root, f)
        new_path = os.path.join(root, f.replace('\\', '/'))
        os.makedirs(os.path.dirname(new_path), exist_ok=True)
        shutil.move(old_path, new_path)
        print(f'Moved {f} to {new_path}')
