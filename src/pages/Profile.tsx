import { useApp } from '../app/context'
import { Heading } from '../components/Blocks'

export function StudentProfile() {
  const { user, action, logout } = useApp()
  return <><Heading title="Profil mahasiswa" text={user!.email} /><form className="panel form-grid" onSubmit={async e => {
    e.preventDefault(); await action('/users/me','PATCH',{name: new FormData(e.currentTarget).get('name')},'Nama tersimpan.')
  }}><label>Nama mahasiswa<input name="name" defaultValue={user!.name} maxLength={100} required /></label><button className="button primary">Simpan nama</button></form>
  <form className="panel form-grid" onSubmit={async e => {
    e.preventDefault(); const form = e.currentTarget
    if (await action('/users/me/password','PUT',Object.fromEntries(new FormData(form)), 'Kata sandi diperbarui.')) form.reset()
  }}><h2>Ubah kata sandi</h2>{[['oldPassword','Kata sandi lama'],['password','Kata sandi baru'],['confirm','Konfirmasi kata sandi baru']].map(([key,label]) =>
    <label key={key}>{label}<input type="password" name={key} required maxLength={128} minLength={key === 'oldPassword' ? 1 : 8} autoComplete={key === 'oldPassword' ? 'current-password' : 'new-password'} /></label>)}
    <button className="button primary">Simpan kata sandi</button></form><button className="button secondary" onClick={logout}>Keluar dari akun</button></>
}
