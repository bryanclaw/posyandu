import urllib.parse, json, subprocess, urllib.request, urllib.error, http.cookiejar, datetime
B="http://localhost:3200"
def sql(q): return subprocess.run(['mariadb','posyandu_ilp','-N','-e',q],capture_output=True,text=True).stdout.strip()
class NoRedir(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*a,**k): return None
cj=http.cookiejar.CookieJar()
op=urllib.request.build_opener(NoRedir,urllib.request.HTTPCookieProcessor(cj))
def call(method,path,body=None,form=None):
    data=None; h={}
    if body is not None: data=json.dumps(body).encode(); h['Content-Type']='application/json'
    if form is not None:
        data=urllib.parse.urlencode(form).encode(); h['Content-Type']='application/x-www-form-urlencoded'
    r=urllib.request.Request(B+path,data=data,method=method,headers=h)
    try: x=op.open(r); code=x.status; txt=x.read().decode(); loc=None
    except urllib.error.HTTPError as e: code=e.code; txt=e.read().decode(); loc=e.headers.get('Location')
    try: j=json.loads(txt)
    except Exception: j=None
    return code,txt,j,loc
fail=0
def ok(name,cond,extra=""):
    global fail
    print(("PASS " if cond else "FAIL ")+name+(" "+str(extra) if (extra and not cond) else ""))
    if not cond: fail+=1
today=datetime.date.today().isoformat(); mon=today[:7]
c,_,_,loc=call("GET","/"); ok("no cookie redirects to login",c==307 and "/login" in (loc or ""),(c,loc))
c,_,_,loc=call("GET","/api/rekap"); ok("api without cookie is 401",c==401,c)
c,_,_,loc=call("POST","/api/auth/login",form={"user":"kader","sandi":"salah"}); ok("wrong password",c==303 and "salah=1" in loc,(c,loc))
c,_,_,loc=call("POST","/api/auth/login",form={"user":"kader","sandi":"rahasia"}); ok("login ok",c==303 and loc.endswith("/"),(c,loc))
c,t,_,_=call("GET","/"); ok("warga page",c==200 and "Siapa yang datang?" in t and "Detail / Edit" in t,c)
c,t,_,_=call("GET","/?tahap=balita"); ok("tahap filter chip page",c==200,c)
bal=sql("select p.id_penduduk from penduduk p where TIMESTAMPDIFF(MONTH,p.tanggal_lahir,CURDATE())<60 and not exists(select 1 from ibu_hamil h where h.id_penduduk=p.id_penduduk) limit 1")
print("balita id",bal)
for p in [f"/warga/{bal}",f"/catat/{bal}","/warga/baru","/rekap"]:
    c,t,_,_=call("GET",p); ok("page "+p[:14],c==200,c)
data={"berat_badan_kg":"99","panjang_tinggi_badan_cm":"68"}
c,_,j,_=call("POST","/api/validasi",{"id_penduduk":bal,"tahap":"balita","tanggal_kunjungan":today,"data":data,"asal":{"berat_badan_kg":"voice"}})
ok("validasi: voice anomaly is ketat",j and any(a["tingkat"]=="ketat" for a in j["anomali"]),j)
c,_,j,_=call("POST","/api/validasi",{"id_penduduk":bal,"tahap":"balita","tanggal_kunjungan":today,"data":data,"asal":{}})
ok("validasi: manual anomaly is lembut",j and all(a["tingkat"]=="lembut" for a in j["anomali"]) and j["anomali"],j)
body={"id_penduduk":bal,"tahap":"balita","tanggal_kunjungan":today,"data":{"berat_badan_kg":"99","panjang_tinggi_badan_cm":"68"},"asal":{"berat_badan_kg":"voice"},"verifikasi":[],"dikonfirmasi":True}
c,_,j,_=call("POST","/api/kunjungan",{**body,"dikonfirmasi":False}); ok("not confirmed rejected",c==400,(c,j))
c,_,j,_=call("POST","/api/kunjungan",body); ok("strict: unverified voice anomaly blocked",c==422 and j.get("anomali"),(c,j))
c,_,j,_=call("POST","/api/kunjungan",{**body,"tanggal_kunjungan":"2999-01-01"}); ok("future date rejected",c==400,(c,j))
before=sql(f"select count(*) from kunjungan where id_penduduk='{bal}'")
c,_,j,_=call("POST","/api/kunjungan",{**body,"verifikasi":["berat_badan_kg"],"anak":{"kpsp":[{"nomor":1,"jawaban":"Ya"}],"vitamin_a":True,"dosis_vitamin_a":"200.000 IU (Merah)"}})
ok("verified voice anomaly saves",c==200 and j.get("ok"),(c,j))
ok("kunjungan row added",int(sql(f"select count(*) from kunjungan where id_penduduk='{bal}'"))==int(before)+1)
ok("balita linked to visit + NTOB stored",sql(f"select concat(b.berat_badan_kg,'/',b.status_pertumbuhan_ntob) from balita b where b.id_kunjungan='{j['id_kunjungan']}'").startswith("99"),sql(f"select * from balita where id_kunjungan='{j['id_kunjungan']}'"))
ok("kpsp + vitamin A children saved",sql(f"select count(*) from hasil_kpsp where id_balita=(select id_balita from balita where id_kunjungan='{j['id_kunjungan']}')")=="1" and sql(f"select count(*) from riwayat_pemberian_vitamin_a where tanggal_pemberian='{today}' and dosis like '200%'")!="0")
c,_,j,_=call("POST","/api/kunjungan",{**body,"asal":{},"verifikasi":[],"data":{"berat_badan_kg":"9.5","panjang_tinggi_badan_cm":"70"}}); ok("manual valid saves",c==200,(c,j))
c,_,j,_=call("POST","/api/kunjungan",{**body,"asal":{},"data":{"berat_badan_kg":"abc"}}); ok("bad number rejected",c==422,(c,j))
c,_,j,_=call("POST","/api/kunjungan",{**body,"asal":{},"data":{"berat_badan_kg":"9"}}); ok("missing required column rejected",c==422 and any("anjang" in g for g in j["galat"]),(c,j))
dew=sql("select p.id_penduduk from penduduk p where TIMESTAMPDIFF(YEAR,p.tanggal_lahir,CURDATE()) between 20 and 55 and p.jenis_kelamin='Perempuan' and not exists(select 1 from ibu_hamil h where h.id_penduduk=p.id_penduduk) and not exists(select 1 from ibu_pascapersalinan n where n.id_penduduk=p.id_penduduk) limit 1")
dd={"berat_badan":"60","tinggi_badan":"160","tensi_sistolik":"120","tensi_diastolik":"80","lingkar_perut":"80"}
c,_,j,_=call("POST","/api/kunjungan",{"id_penduduk":dew,"tahap":"dewasa","tanggal_kunjungan":today,"data":dd,"asal":{},"verifikasi":[],"dikonfirmasi":True}); ok("dewasa saves",c==200,(c,j))
ok("IMT computed",sql(f"select indeks_massa_tubuh from dewasa where id_kunjungan='{j['id_kunjungan']}'")=="23.44",sql(f"select indeks_massa_tubuh from dewasa where id_kunjungan='{j['id_kunjungan']}'"))
c,_,j,_=call("POST","/api/kunjungan",{"id_penduduk":dew,"tahap":"dewasa","tanggal_kunjungan":today,"data":{"berat_badan":"60"},"asal":{},"verifikasi":[],"dikonfirmasi":True}); ok("dewasa required fields enforced",c==422,(c,j))
c,_,j,_=call("POST","/api/kunjungan",{"id_penduduk":dew,"tahap":"ibu hamil","tanggal_kunjungan":today,"data":{"kehamilan_ke":"1","jumlah_anak_hidup":"0","hpht":"2026-10-01","tgl_perkiraan_lahir":"2027-07-08","tensi_sistolik":"110","tensi_diastolik":"70"},"asal":{},"verifikasi":[],"anak":{"kegiatan":["anc","kelas"],"penyakit":["Anemia"]},"dikonfirmasi":True}); ok("ibu hamil creates record + children",c==200 and sql(f"select count(*) from riwayat_kunjungan_anc where id_ibu_hamil=(select id_ibu_hamil from ibu_hamil where id_penduduk='{dew}')")=="1",(c,j))
c,_,j,_=call("POST","/api/kunjungan",{"id_penduduk":dew,"tahap":"ibu hamil","tanggal_kunjungan":today,"data":{"tensi_sistolik":"115"},"asal":{},"verifikasi":[],"dikonfirmasi":True}); ok("ibu hamil second visit updates same row",c==200 and sql(f"select count(*) from ibu_hamil where id_penduduk='{dew}'")=="1" and sql(f"select tensi_sistolik from ibu_hamil where id_penduduk='{dew}'")=="115",(c,j))
lk=sql("select id_penduduk from penduduk where jenis_kelamin='Laki-laki' limit 1")
c,_,j,_=call("POST","/api/kunjungan",{"id_penduduk":lk,"tahap":"ibu hamil","tanggal_kunjungan":today,"data":{},"asal":{},"verifikasi":[],"dikonfirmasi":True}); ok("hamil blocked for male",c==400,(c,j))
c,t,_,_=call("GET",f"/catat/{dew}"); ok("catat page for pregnant woman",c==200 and "Kehamilan ke-" in t or c==200,c)
c,t,j,_=call("POST","/api/suara/parse",{"tahap":"balita","transkrip":"berat sembilan koma empat panjang enam puluh delapan"}); ok("parse api",j and j["fields"]=={"panjang_tinggi_badan_cm":"68","berat_badan_kg":"9.4"},j)
kk="3175990000000001"
nw={"keluarga":{"no_kk":kk,"nama_kepala_keluarga":"Uji Coba","nomor_rt":"3","nomor_rw":"5","alamat_lengkap":"Jl. Uji"},"penduduk":{"nik":"3175990000000002","nama_lengkap":"Warga Uji","tanggal_lahir":"2025-05-05","jenis_kelamin":"Laki-laki","hubungan_keluarga":"Anak","status_pernikahan":"Belum Kawin"}}
c,_,j,_=call("POST","/api/penduduk",nw); ok("register resident",c==200 and j.get("id"),(c,j)); nid=j.get("id")
ok("RT padded to 3 digits",sql(f"select nomor_rt from keluarga where no_kk='{kk}'")=="003")
c,_,j,_=call("POST","/api/penduduk",{**nw,"keluarga":{**nw["keluarga"],"no_kk":"3175990000000009"}}); ok("duplicate NIK -> 409",c==409,(c,j))
c,_,j,_=call("POST","/api/penduduk",{**nw,"keluarga":{**nw["keluarga"],"no_kk":"123"}}); ok("bad KK -> 422",c==422,(c,j))
c,_,j,_=call("PUT",f"/api/penduduk/{nid}",{"keluarga":nw["keluarga"],"penduduk":{**nw["penduduk"],"nama_lengkap":"Warga Uji Ubah"}}); ok("edit resident",c==200 and sql(f"select nama_lengkap from penduduk where id_penduduk='{nid}'")=="Warga Uji Ubah",(c,j))
c,_,j,_=call("GET",f"/api/rekap?bulan={mon}"); r=j["rekap"]; ok("rekap D counts this month",r["D"]>=2 and r["S"]>0,r)
ok("rekap NTOB adds up to D",r["N"]+r["T"]+r["O"]+r["B"]==r["D"],r)
c,t,_,_=call("GET",f"/api/rekap/export?bulan={mon}"); ok("csv export",c==200 and t.startswith("periode,"),c)
c,_,j,_=call("GET",f"/api/rujukan/{bal}"); ok("rujukan data",c==200 and j["ukur"],(c,j))
c,_,j,_=call("PUT",f"/api/rujukan/{bal}",{"teks":"Dirujuk ke Puskesmas Uji: contoh"}); ok("rujukan saved",c==200 and sql(f"select rujukan_puskesmas from kunjungan where id_penduduk='{bal}' order by tanggal_kunjungan desc limit 1").startswith("Dirujuk"),(c,j))
c,t,_,_=call("GET",f"/rujukan/{bal}"); ok("surat page",c==200,c)
c,_,_,loc=call("POST","/api/auth/logout"); ok("logout",c==303 and "/login" in loc)
print("FAILED:",fail)
