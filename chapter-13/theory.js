'use strict';
(() => {
  function check(q,a){
    const fields={note:a.note===q.note,type:a.type===q.type};
    if(q.harmony)fields.harmony=a.harmony===q.harmony;
    return {ok:Object.values(fields).every(Boolean),fields,explanation:q.explanation};
  }
  const api={check};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else globalThis.NctTheory=api;
})();
