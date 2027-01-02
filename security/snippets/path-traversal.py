import os

BASE = os.path.realpath("uploads")      # the only folder they may read


def safe_path(name):
    # realpath works out every .. and every link
    path = os.path.realpath(os.path.join(BASE, name))
    if os.path.commonpath([BASE, path]) != BASE:
        raise PermissionError("outside the folder")
    return path


print(os.path.relpath(safe_path("photo.jpg"), BASE))

for name in ["../secret.txt", "/etc/passwd"]:
    try:
        safe_path(name)
    except PermissionError as error:
        print(name, "->", error)
