const apply = require("../apply-sql");
module.exports={up:q=>apply(q,'002.sql'),down:q=>{
 if(process.env.FLUX_DISPOSABLE!=='YES') throw Error('Rollback restricted to disposable database');
 return apply(q,'down002.sql');
}};
