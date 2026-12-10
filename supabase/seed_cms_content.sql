-- Optional seed: mirrors current static site content (run after 001_cms_schema.sql)

insert into news (title, slug, excerpt, featured_image_url, category, author, document_url, status, published_at)
values
  (
    'Condolence Message and Tribute on the Passing of Hon. Uncle Bona Malwal Madut Ring',
    'condolence-tribute-bona-malwal-madut-ring',
    'On behalf of the Board of Trustees and membership of the White Nile and Sudd Centre, a tribute to Hon. Bona Malwal Madut Ring.',
    '/gallery/field-whatsapp-01.jpg',
    'Tribute',
    'WNSC Board of Trustees',
    '/press/condolence-tribute-bona-malwal-madut-ring.pdf',
    'published',
    '2025-11-03T00:00:00Z'
  ),
  (
    'Press Release on First Conference with Wake Forest University',
    'press-release-first-conference-wfu',
    'Official release on the WNSC and Wake Forest University hybrid global conference on climate change impacts on the Sudd Wetland.',
    '/gallery/aerial-river-basin.jpg',
    'Press Release',
    'WNSC',
    '/press/press-release-first-conference-wfu.pdf',
    'published',
    '2026-05-02T00:00:00Z'
  ),
  (
    'Press Release on Conclusion of the Sudd Wetland Hybrid Global Conference',
    'press-release-sudd-wetland-conference-may-2026',
    'Joint WNSC and Wake Forest University statement on outcomes from the Sudd Wetland hybrid global conference.',
    '/sudd-wetland-conference-linkedin.jpg',
    'Press Release',
    'WNSC',
    '/press-release-sudd-wetland-conference-may-2026.pdf',
    'published',
    '2026-05-02T00:00:00Z'
  ),
  (
    'Congratulatory Message to H.E. Salva Kiir Mayardit',
    'congratulatory-message-salva-kiir-mayardit',
    'Message from the WNSC Board of Trustees on signing South Sudan’s accession to the Nile Basin Cooperative Framework Agreement.',
    '/wnsc-facebook-2.jpg',
    'Press Release',
    'WNSC Board of Trustees',
    '/press/congratulatory-message-salva-kiir-mayardit.pdf',
    'published',
    '2024-08-10T00:00:00Z'
  ),
  (
    'Isaac Liabwel and Tong Deng on Radio Miraya',
    'isaac-liabwel-tong-deng-radio-miraya',
    'Discussion on water, peace, and the future: governing the Sudd Wetland for national stability.',
    '/gallery/radio-miraya-isaac-tong.png',
    'Media',
    'WNSC',
    null,
    'published',
    now()
  )
on conflict (slug) do nothing;

insert into resources (title, slug, description, category, author_org, year, cover_image_url, file_url, file_type, status, published_at)
values
  (
    'WNSC Final Draft Charter',
    'wnsc-final-draft-charter-9-june-2023',
    'Founding charter establishing the White Nile and Sudd Centre as a juridical think tank.',
    'Governance',
    'WNSC',
    2023,
    null,
    '/resources/wnsc-final-draft-charter-9-june-2023.pdf',
    'application/pdf',
    'published',
    '2023-06-09T00:00:00Z'
  ),
  (
    'WNSC Concept Note',
    'wnsc-concept-note',
    'Foundational concept note for the White Nile and Sudd Centre in Juba.',
    'Strategy',
    'WNSC',
    2022,
    null,
    '/resources/wnsc-concept-note.pdf',
    'application/pdf',
    'published',
    '2022-10-23T00:00:00Z'
  ),
  (
    'Urgent Memo on Water Resources and Wetlands',
    'urgent-memo-water-resources-wetlands',
    'Memo to H.E. Salva Kiir Mayardit on preservation and management of water resources and wetlands.',
    'Advocacy',
    'National Experts of South Sudan',
    2022,
    null,
    '/resources/urgent-memo-water-resources-wetlands.pdf',
    'application/pdf',
    'published',
    '2022-07-25T00:00:00Z'
  )
on conflict (slug) do nothing;
