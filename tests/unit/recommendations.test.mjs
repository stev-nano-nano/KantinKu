import { expect,test } from 'vitest'
import { recommendations } from '../../server/read-model.mjs'
const stall = (id,completed=0) => ({id,completed,createdAt:'2026-12-01',open:true,active:true,ownerActive:true,availableCount:1})
test('stan ramai dan stan tanpa penjualan mendapat tempat menurut urutan dan rotasi harian',()=>{
  const rows=[stall('pop',10),...['A','B','C','D','E'].map(x=>stall(x))]
  const seen=new Set()
  for(let day=0;day<5;day++){
    const rec=recommendations(rows,[],day)
    expect(rec.stallPicks[0]).toBe('pop')
    rec.stallPicks.forEach(id=>seen.add(id))
    expect(rec).toEqual(recommendations([...rows].reverse(),[],day))
  }
  expect(seen.size).toBe(6)
})
test('filter stok, akun dan operasional; popularitas hanya dari penjualan selesai',()=>{
  const rows=[{...stall('closed'),open:false},{...stall('off'),ownerActive:false},{...stall('empty'),availableCount:0}]
  const food=(id,sold,stock,orderable)=>({id,sold,stock,orderable,createdAt:'2026-12-01'})
  const rec=recommendations(rows,[food('new',0,1,true),food('pop',7,3,true),food('empty',9,0,true),food('off',12,2,false)])
  expect(rec.stallPicks).toEqual([]);expect(rec.menuPopular).toEqual(['pop']);expect(rec.menuNew).toEqual(['new','pop'])
})
