const express = require('express');

function createSessionRouter({ store }) {
  const router = express.Router();
  router.delete('/:sessionId', (req, res) => {
    const agent = ['amaris', 'lex'].includes(req.query.agent) ? req.query.agent : undefined;
    store.clear(req.params.sessionId, agent);
    res.json({ message: 'Historial borrado.' });
  });
  return router;
}

module.exports = { createSessionRouter };
