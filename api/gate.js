// 가이드북 비밀번호 확인 (값은 Vercel > Settings > Environment Variables 에 저장)
const BRANCHES = ['anam', 'seonjeongneung', 'namyeong', 'gasan', 'hoegi'];
const read = (id, key) => (process.env[`GUIDE_${id.toUpperCase()}_${key}`] || '').trim();

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  // 힌트 조회
  if (req.method === 'GET') {
    const id = String((req.query && req.query.branch) || '');
    if (!BRANCHES.includes(id)) return res.status(404).json({ error: 'unknown_branch' });
    const ko = read(id, 'HINT');
    return res.status(200).json({ hintKo: ko, hintEn: read(id, 'HINT_EN') || ko });
  }

  // 비밀번호 확인
  if (req.method === 'POST') {
    let body;
    try { body = req.body; } catch (e) { return res.status(400).json({ error: 'bad_request' }); }
    const id = String((body && body.branch) || '');
    const input = String((body && body.password) || '').replace(/\s/g, '');
    if (!BRANCHES.includes(id)) return res.status(404).json({ error: 'unknown_branch' });

    const password = read(id, 'PW').replace(/\s/g, '');
    const url = read(id, 'URL');
    if (!password || !/^https:\/\//.test(url)) return res.status(503).json({ error: 'not_configured' });

    if (input !== password) {
      await new Promise(r => setTimeout(r, 700)); // 반복 대입 늦추기
      return res.status(401).json({ error: 'wrong_password' });
    }
    return res.status(200).json({ url });
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'method_not_allowed' });
};
