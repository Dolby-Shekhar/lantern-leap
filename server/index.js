const express=require('express'),cors=require('cors'),mongoose=require('mongoose'),rateLimit=require('express-rate-limit');
const Score=mongoose.model('Score',new mongoose.Schema({board:String,name:String,ms:Number,assist:Boolean}).index({board:1,ms:1}));
// each name belongs to the first player ID that uses it (case-insensitive)
const Owner=mongoose.model('Owner',new mongoose.Schema({_id:String,pid:String}));
const app=express();
app.set('trust proxy',1); // Render sits behind a proxy
const limit=rateLimit({windowMs:60000,limit:10});
app.use(cors({origin:process.env.ORIGIN}),express.json({limit:'1kb'}));
const ok=b=>typeof b==='string'&&/^(L\d{1,2}|\d{4}-\d\d-\d\d)$/.test(b);
app.get('/scores/:board',async(q,r,next)=>{try{if(!ok(q.params.board))return r.sendStatus(400);
 r.json(await Score.find({board:q.params.board},'name ms assist -_id').sort('ms').limit(5))}catch(e){next(e)}});
app.get('/rank/:board',async(q,r,next)=>{try{const ms=Number(q.query.ms);if(!ok(q.params.board)||!Number.isInteger(ms))return r.sendStatus(400);
 r.json({rank:1+await Score.countDocuments({board:q.params.board,ms:{$lt:ms}})})}catch(e){next(e)}});
app.post('/scores',limit,async(q,r,next)=>{try{const{board,name,ms,pid,assist}=q.body||{};
 if(!ok(board)||typeof name!=='string'||!name.trim()||!Number.isInteger(ms)||ms<3000)return r.sendStatus(400);
 const n=name.trim().slice(0,16);
 const key=n.toLowerCase(),id=typeof pid==='string'&&/^[0-9a-f]{32}$/.test(pid)?pid:null;
 const owner=id?await Owner.findOneAndUpdate({_id:key},{$setOnInsert:{pid:id}},{upsert:true,new:true}):await Owner.findById(key);
 if(owner&&owner.pid!==id)return r.sendStatus(409);
 // the assist mark always belongs to the time that is stored
 const old=await Score.findOne({board,name:n});
 if(!old||ms<old.ms)await Score.updateOne({board,name:n},{$set:{ms,assist:assist===true}},{upsert:true});r.sendStatus(204)}catch(e){next(e)}});
mongoose.connect(process.env.MONGODB_URI).then(()=>app.listen(process.env.PORT||3000));
