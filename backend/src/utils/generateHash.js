const crypto = require('crypto');
const bcrypt = require('bcrypt');

(async () => {
  const raw = 'admin123';

  const sha = crypto.createHash('sha256').update(raw).digest('hex');
  const finalHash = await bcrypt.hash(sha, 10);

  console.log(finalHash);
})();