import {firebaseConfig as cfg} from './firebase-config.mjs';
const B='https://www.gstatic.com/firebasejs/10.12.2/';
const state=s=>window.cloudState&&window.cloudState(s);
if(!cfg||!cfg.apiKey||String(cfg.apiKey).startsWith('COLE')){state({enabled:false,reason:'config'})}
else try{
 const [{initializeApp},A,F]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-firestore.js')]);
 const app=initializeApp(cfg),auth=A.getAuth(app);
 const db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})});
 const ref=(n,id)=>F.doc(db,'users',auth.currentUser.uid,n,id);
 const falhas=[];const avisa=()=>window.onSyncErr&&window.onSyncErr(falhas.length);
 const tenta=op=>op().then(()=>{const i=falhas.findIndex(f=>f.op===op);if(i>=0)falhas.splice(i,1);avisa()}).catch(e=>{console.error(e);if(!falhas.some(f=>f.op===op))falhas.push({op});avisa()});
 window.Cloud={get ready(){return !!auth.currentUser},retry:()=>[...falhas].forEach(f=>tenta(f.op)),
  signIn:(e,p)=>A.signInWithEmailAndPassword(auth,e,p),signUp:(e,p)=>A.createUserWithEmailAndPassword(auth,e,p),
  google:()=>A.signInWithPopup(auth,new A.GoogleAuthProvider()).catch(e=>{if(['auth/popup-blocked','auth/operation-not-supported-in-this-environment'].includes(e.code))return A.signInWithRedirect(auth,new A.GoogleAuthProvider());throw e}),
  reset:e=>A.sendPasswordResetEmail(auth,e),signOut:()=>A.signOut(auth),
  deleteAccount:async()=>{const u=auth.currentUser;if(!u)return;
   for(const n of ['tx','projetos','contas','cats']){const snap=await F.getDocs(F.collection(db,'users',u.uid,n));
    await Promise.all(snap.docs.map(d=>F.deleteDoc(d.ref)))}
   await A.deleteUser(u)},
  put:(n,r)=>{const {id,...d}=r;Object.keys(d).forEach(k=>d[k]===undefined&&delete d[k]);return tenta(()=>F.setDoc(ref(n,id),d))},
  del:(n,id)=>tenta(()=>F.deleteDoc(ref(n,id)))};
 A.getRedirectResult(auth).catch(console.error);
 let un=[];
 A.onAuthStateChanged(auth,u=>{un.forEach(f=>f());un=[];
  if(u)for(const n of ['tx','projetos','contas','cats'])un.push(F.onSnapshot(F.collection(db,'users',u.uid,n),{includeMetadataChanges:true},s=>window.onRemote&&window.onRemote(n,s.docs.map(d=>({id:d.id,...d.data()})),s.metadata.hasPendingWrites)));
  state({enabled:true,user:u?u.uid:null})});
}catch(e){console.error(e);state({enabled:false,reason:'load'})}
