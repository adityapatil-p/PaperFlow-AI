import pymupdf

doc = pymupdf.open(r'C:\Users\Asus\Downloads\7th Sem Syllabus CSE_compressed.pdf')
print(f'Total pages: {len(doc)}')

for i in range(len(doc)):
    page = doc[i]
    text = page.get_text('text')
    blocks = page.get_text('blocks')
    print(f'\n=== PAGE {i+1} ===')
    print(f'Text length: {len(text)}')
    print(f'Blocks: {len(blocks)}')
    if text.strip():
        print(text[:2000])
    else:
        # Try to extract from image
        images = page.get_images()
        print(f'Images: {len(images)}')

doc.close()
