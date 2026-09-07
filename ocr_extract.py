import pymupdf
import pytesseract
from PIL import Image
import io
import os

# Set tesseract path
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

pdf_path = r'C:\Users\Asus\Downloads\7th Sem Syllabus CSE_compressed.pdf'
output_dir = r'C:\Users\Asus\Desktop\paperflow\pdf_text'
os.makedirs(output_dir, exist_ok=True)

doc = pymupdf.open(pdf_path)
print(f'Total pages: {len(doc)}')

all_text = []
for i in range(len(doc)):
    page = doc[i]
    # Render page to image
    pix = page.get_pixmap(dpi=300)
    img = Image.open(io.BytesIO(pix.tobytes('png')))
    
    # OCR the image
    text = pytesseract.image_to_string(img)
    all_text.append(f'=== PAGE {i+1} ===\n{text}')
    print(f'Page {i+1}: {len(text)} chars extracted')

doc.close()

# Save all text
full_text = '\n\n'.join(all_text)
with open(os.path.join(output_dir, 'syllabus_text.txt'), 'w', encoding='utf-8') as f:
    f.write(full_text)

print(f'\nTotal text: {len(full_text)} chars')
print(f'Saved to: {output_dir}\\syllabus_text.txt')
