import {shellStepDocument} from './shell-step.js';
self.onmessage=({data})=>{
 try{self.postMessage({result:shellStepDocument(data.profile,data.parameters)});}
 catch(error){self.postMessage({error:error.message});}
};
