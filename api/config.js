import{url,key}from'./_db.js';
// These two values are meant to be public. The database rules protect the data.
export default(q,s)=>{s.setHeader('cache-control','public, max-age=60');s.status(200).json({url:url(),key:key()})};
