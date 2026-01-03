import os, shutil, logging

logger = logging.getLogger(__name__)

class LocalStorage:
    def __init__(self, base_dir: str):
        self.base_dir = base_dir
        os.makedirs(self.base_dir, exist_ok=True)

    def final_path(self, filename: str) -> str: return os.path.join(self.base_dir, filename)
    def save_bytes(self, data: bytes, filename: str) -> str:
        with open(self.final_path(filename), 'wb') as f: f.write(data)
        return self.final_path(filename)
    def delete_file(self, filename: str) -> bool:
        path = self.final_path(filename)
        if os.path.exists(path): os.remove(path); return True
        return False

_storage_instance = None
def get_storage(base_dir: str) -> LocalStorage:
    global _storage_instance
    if _storage_instance is None: _storage_instance = LocalStorage(base_dir)
    return _storage_instance
