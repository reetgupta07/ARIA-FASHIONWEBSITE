/* ARIA React collection: state, ref, effect, Promise and image-array rendering. */
const { useState, useEffect, useRef } = React;
const ARIA_PRODUCTS = [
 {id:'p1',name:'Denim Wrap Halter Top',category:'Western',price:'₹2,299',image:'https://i.pinimg.com/1200x/94/f0/2d/94f02dfb0105bea8475310a9a32cc9fa.jpg',href:'western.html'},
 {id:'p2',name:'Sharara Suit Set',category:'Ethnic',price:'₹6,500',image:'https://i.pinimg.com/736x/af/06/58/af0658aa1b2fe2afccb52e5e137a8477.jpg',href:'ethnic.html'},
 {id:'p3',name:'Luna Metallic Handbag',category:'Accessories',price:'₹3,999',image:'https://i.pinimg.com/1200x/66/19/af/6619af204896a5458776bb3ad510a420.jpg',href:'accessories.html'},
 {id:'p4',name:'Ivory Lace Slingback Heels',category:'Footwear',price:'₹4,499',image:'https://i.pinimg.com/736x/64/3c/51/643c51814b8b6d609425501f936fceda.jpg',href:'footwear.html'}
];
function AriaReactCollection(){
 const [products,setProducts]=useState([]);
 const [category,setCategory]=useState('All');
 const [query,setQuery]=useState('');
 const searchRef=useRef(null);
 useEffect(()=>{
   let mounted=true;
   // Promise-based async data loading; replaceable with an API call later.
   Promise.resolve(ARIA_PRODUCTS).then(data=>{if(mounted)setProducts(data);});
   return ()=>{mounted=false;};
 },[]);
 const visible=products.filter(p=>(category==='All'||p.category===category)&&p.name.toLowerCase().includes(query.toLowerCase()));
 const categories=['All','Western','Ethnic','Accessories','Footwear'];
 return <section className="react-edit" aria-labelledby="react-edit-title">
  <div className="react-edit__head"><p className="react-edit__eyebrow">A little React-powered edit</p><h2 id="react-edit-title" className="react-edit__title">Find Your Next Favourite</h2><p>Browse the collection with instant filters.</p></div>
  <div className="react-edit__tools"><input ref={searchRef} className="react-edit__search" type="search" placeholder="Search this edit…" value={query} onChange={e=>setQuery(e.target.value)} aria-label="Search featured products"/><button className="btn-outline" type="button" onClick={()=>{setQuery('');setCategory('All');searchRef.current&&searchRef.current.focus();}}>Reset</button></div>
  <div className="react-edit__filters" aria-label="Filter featured products">{categories.map(c=><button type="button" key={c} className={category===c?'active':''} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div>
  {visible.length?<div className="react-edit__grid">{visible.map(product=><a className="react-edit__card" href={product.href} key={product.id}><img src={product.image} alt={product.name} loading="lazy"/><div><h3>{product.name}</h3><p>{product.price}</p></div></a>)}</div>:<p className="react-edit__empty">No pieces match your search. Try another name or category.</p>}
 </section>;
}
const homeMount=document.getElementById('aria-react-collection');
if(homeMount) ReactDOM.createRoot(homeMount).render(<AriaReactCollection/>);
