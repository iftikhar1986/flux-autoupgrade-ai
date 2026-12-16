const {DataTypes:D,literal}=require('sequelize');
const catalog=require('./catalog.json');
const types={s:D.TEXT,m:D.DECIMAL(18,2),q:D.DECIMAL(18,2),u:D.UUID,n:D.DECIMAL(12,5),i:D.INTEGER,t:D.DATE,d:D.DATEONLY,j:D.JSONB,b:D.BOOLEAN};
function init(sequelize){
 const M={};
 for(const [name,fields] of Object.entries(catalog)){
  const attrs={};
  for(const [f,[type,nullable]] of Object.entries(fields)){
   attrs[f]={type:types[type],allowNull:nullable,primaryKey:f==='id'};
   if(f==='id') attrs[f].defaultValue=D.UUIDV4;
   if(f==='created_at') attrs[f].defaultValue=literal('CURRENT_TIMESTAMP');
  }
  M[name]=sequelize.define(name,attrs,{schema:'flux',tableName:name,timestamps:false,freezeTableName:true});
 }
 // Composite scope constraints live in the migration. UUID keys are globally unique.
 for(const [name,fields] of Object.entries(catalog)){
  for(const [f,[,,target]] of Object.entries(fields)) if(target){
   const link={foreignKey:f,constraints:false};
   M[name].belongsTo(M[target],{...link,as:'ref_'+f});
   M[target].hasMany(M[name],{...link,as:name+'_by_'+f});
  }
 }
 return M;
}
// Pass only server-verified scope and use the transaction on EVERY query.
async function scoped(sequelize,tenant,branch,work){
 if(!tenant) throw Error('tenant required');
 return sequelize.transaction(async transaction=>{
  await sequelize.query("SELECT set_config('flux.tenant',$1,true), set_config('flux.branch',$2,true)",{bind:[tenant,branch||''],transaction});
  return work(transaction);
 });
}
module.exports={init,scoped};
