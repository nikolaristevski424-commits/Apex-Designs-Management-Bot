const sessions=new Map();
module.exports={
  get(id){if(!sessions.has(id))sessions.set(id,{service:null,addons:[]});return sessions.get(id);},
  set(id,d){sessions.set(id,d);},
  clear(id){sessions.delete(id);}
};
