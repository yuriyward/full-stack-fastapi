import io
from datetime import datetime
from typing import Tuple

from PIL import Image, ImageDraw, ImageFont


class ImageProcessingError(Exception):
    """Custom exception for image processing errors."""
    pass


def validate_image(image_data: bytes, max_size_mb: int = 5) -> Tuple[bool, str]:
    """
    Validate uploaded image file.
    
    Args:
        image_data: Raw image bytes
        max_size_mb: Maximum file size in megabytes
        
    Returns:
        Tuple of (is_valid, error_message)
    """
    # Check file size
    max_size_bytes = max_size_mb * 1024 * 1024
    if len(image_data) > max_size_bytes:
        return False, f"Image size exceeds {max_size_mb}MB limit"
    
    # Check minimum size
    if len(image_data) < 100:
        return False, "Invalid image data"
    
    try:
        # Try to open and validate image
        with Image.open(io.BytesIO(image_data)) as img:
            # Check format
            if img.format not in ['JPEG', 'PNG', 'WEBP']:
                return False, "Image format must be JPEG, PNG, or WebP"
            
            # Check dimensions (minimum 32x32, maximum 4096x4096)
            width, height = img.size
            if width < 32 or height < 32:
                return False, "Image must be at least 32x32 pixels"
            if width > 4096 or height > 4096:
                return False, "Image must not exceed 4096x4096 pixels"
                
            return True, ""
            
    except Exception as e:
        return False, f"Invalid image format: {str(e)}"


def resize_image(image_data: bytes, target_size: int = 150, quality: int = 85) -> Tuple[bytes, str]:
    """
    Resize image to target dimensions and optimize for web.
    
    Args:
        image_data: Raw image bytes
        target_size: Target width/height in pixels (square)
        quality: JPEG quality (1-100)
        
    Returns:
        Tuple of (processed_image_bytes, content_type)
        
    Raises:
        ImageProcessingError: If image processing fails
    """
    try:
        with Image.open(io.BytesIO(image_data)) as img:
            # Convert to RGB if necessary (handles RGBA, P mode images)
            if img.mode in ('RGBA', 'P'):
                # Create white background for transparency
                background = Image.new('RGB', img.size, (255, 255, 255))
                if img.mode == 'P':
                    img = img.convert('RGBA')
                background.paste(img, mask=img.split()[-1] if img.mode == 'RGBA' else None)
                img = background
            elif img.mode != 'RGB':
                img = img.convert('RGB')
            
            # Calculate dimensions maintaining aspect ratio
            width, height = img.size
            if width > height:
                new_width = target_size
                new_height = int((height * target_size) / width)
            else:
                new_height = target_size
                new_width = int((width * target_size) / height)
            
            # Resize with high-quality resampling
            img_resized = img.resize((new_width, new_height), Image.Resampling.LANCZOS)
            
            # Create square image with centered content
            final_img = Image.new('RGB', (target_size, target_size), (255, 255, 255))
            paste_x = (target_size - new_width) // 2
            paste_y = (target_size - new_height) // 2
            final_img.paste(img_resized, (paste_x, paste_y))
            
            # Save as optimized JPEG
            output_buffer = io.BytesIO()
            final_img.save(
                output_buffer, 
                format='JPEG', 
                quality=quality,
                optimize=True,
                progressive=True
            )
            
            return output_buffer.getvalue(), "image/jpeg"
            
    except Exception as e:
        raise ImageProcessingError(f"Failed to process image: {str(e)}")


def generate_default_avatar(initials: str = "?", size: int = 150, bg_color: str = "#6366f1") -> Tuple[bytes, str]:
    """
    Generate a default avatar image with initials.
    
    Args:
        initials: Text to display (usually user initials)
        size: Image size in pixels (square)
        bg_color: Background color in hex format
        
    Returns:
        Tuple of (image_bytes, content_type)
    """
    try:
        # Create image with colored background
        img = Image.new('RGB', (size, size), bg_color)
        draw = ImageDraw.Draw(img)
        
        # Try to use a system font, fall back to default
        try:
            # Calculate font size based on image size
            font_size = max(size // 3, 20)
            font = ImageFont.truetype("/System/Library/Fonts/Arial.ttf", font_size)
        except (OSError, IOError):
            # Fall back to default font
            font = ImageFont.load_default()
        
        # Calculate text position to center it
        bbox = draw.textbbox((0, 0), initials, font=font)
        text_width = bbox[2] - bbox[0]
        text_height = bbox[3] - bbox[1]
        
        position = (
            (size - text_width) // 2,
            (size - text_height) // 2
        )
        
        # Draw text in white
        draw.text(position, initials, fill="white", font=font)
        
        # Save as JPEG
        output_buffer = io.BytesIO()
        img.save(output_buffer, format='JPEG', quality=95)
        
        return output_buffer.getvalue(), "image/jpeg"
        
    except Exception as e:
        raise ImageProcessingError(f"Failed to generate default avatar: {str(e)}")


def get_user_initials(full_name: str | None) -> str:
    """
    Extract initials from user's full name.
    
    Args:
        full_name: User's full name
        
    Returns:
        String of initials (max 2 characters)
    """
    if not full_name or not full_name.strip():
        return "?"
    
    words = full_name.strip().split()
    if len(words) == 1:
        return words[0][0].upper()
    else:
        return f"{words[0][0]}{words[-1][0]}".upper()