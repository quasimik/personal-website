// Redirects to the PDF of the most recently created "Live" row in the Notion
// resume database. Notion-hosted file URLs expire after an hour, so a fresh
// one is fetched on each (briefly cached) request.
//
// Env vars:
//   NOTION_TOKEN               internal integration secret (with access to the database)
//   NOTION_RESUME_DATA_SOURCE  data source ID of the resume database

const NOTION_VERSION = '2025-09-03';
const LIVE_PROPERTY = 'Live';
const FILE_PROPERTY = 'PDF';

export default async function handler(req, res) {
  const token = process.env.NOTION_TOKEN;
  const dataSourceId = process.env.NOTION_RESUME_DATA_SOURCE;
  if (!token || !dataSourceId) {
    return res.status(500).json({ error: 'Resume source not configured' });
  }

  try {
    const response = await fetch(
      `https://api.notion.com/v1/data_sources/${dataSourceId}/query`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Notion-Version': NOTION_VERSION,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filter: { property: LIVE_PROPERTY, checkbox: { equals: true } },
          sorts: [{ timestamp: 'created_time', direction: 'descending' }],
          page_size: 1,
        }),
      }
    );

    if (!response.ok) {
      console.error('Notion query failed', response.status, await response.text());
      return res.status(502).json({ error: 'Failed to fetch resume' });
    }

    const { results } = await response.json();
    const file = results?.[0]?.properties?.[FILE_PROPERTY]?.files?.[0];
    const url = file?.type === 'external' ? file.external?.url : file?.file?.url;
    if (!url) {
      return res.status(404).json({ error: 'No live resume found' });
    }

    // Keep well under Notion's one-hour URL expiry.
    res.setHeader('Cache-Control', 'public, s-maxage=600');
    return res.redirect(307, url);
  } catch (error) {
    console.error('Resume lookup failed', error);
    return res.status(502).json({ error: 'Failed to fetch resume' });
  }
}
