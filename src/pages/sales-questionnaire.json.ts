import {questionnaire} from '../data/questionnaire';
export function GET(){return new Response(JSON.stringify(questionnaire),{headers:{'Content-Type':'application/json; charset=utf-8'}});}
