## Pillow usage in this repo

We use Pillow (`PIL`) only in the backend for user avatar features, implemented in `backend/app/image_processing.py`.

Key operations:

- Image validation: open bytes, ensure format is JPEG/PNG/WebP, check dimensions and size.
- Resizing: convert to RGB, resize with Lanczos, center on a square canvas, export optimized JPEG.
- Default avatar generation: draw initials on a colored square background using a truetype font or fallback.

Entry points:

- `validate_image(image_data: bytes) -> tuple[bool, str]`
- `resize_image(image_data: bytes, target_size: int = 150, quality: int = 85) -> tuple[bytes, str]`
- `generate_default_avatar(initials: str = "?", size: int = 150, bg_color: str = "#6366f1") -> tuple[bytes, str]`

Where used:

- Upload: `POST /api/v1/users/me/avatar` validates and resizes uploads before storing to `User.avatar_data`.
- Fetch: `GET /api/v1/users/{user_id}/avatar` returns stored JPEG or generates a default avatar on the fly.

Notes:

- Stored avatars are normalized to JPEG with `image/jpeg` content type.
- Allowed input formats: JPEG, PNG, WebP; min dimensions 32×32; max 4096×4096; max size 5MB.
- Default font tries `/System/Library/Fonts/Arial.ttf`; falls back to `ImageFont.load_default()` if unavailable.
