package nexs;
import android.app.*;import android.content.*;import android.database.Cursor;import android.net.*;import android.os.*;
import java.io.*;import java.net.*;import java.util.*;import org.json.*;
/** Le cerveau dans le téléphone : Qwen 3.5 2B (Apache 2.0) lancé par llama.cpp (MIT), joignable seulement depuis cette appli. */
final class Cerveau{
 static final String MODELE="https://huggingface.co/unsloth/Qwen3.5-2B-GGUF/resolve/f6d5376be1edb4d416d56da11e5397a961aca8ae/Qwen3.5-2B-Q4_K_M.gguf";
 static final long TAILLE=1280000000L,MINI=1200000000L;
 final Context x;final SharedPreferences p;final String cle=UUID.randomUUID().toString();
 java.lang.Process proc;int port;String erreur="";final ArrayDeque<String> journal=new ArrayDeque<String>();
 Cerveau(Context c){x=c.getApplicationContext();p=x.getSharedPreferences("modele",Context.MODE_PRIVATE);}
 File dossier(){File d=x.getExternalFilesDir(null);return d!=null?d:x.getFilesDir();}
 File modele(){return new File(dossier(),"cerveau.gguf");}
 File moteur(){return new File(x.getApplicationInfo().nativeLibraryDir,"libnexs.so");}
 boolean pret(){return modele().length()>MINI&&impossible().isEmpty();}
 DownloadManager dm(){return (DownloadManager)x.getSystemService(Context.DOWNLOAD_SERVICE);}
 long ram(){ActivityManager.MemoryInfo m=new ActivityManager.MemoryInfo();((ActivityManager)x.getSystemService(Context.ACTIVITY_SERVICE)).getMemoryInfo(m);return m.totalMem;}
 String impossible(){if(!moteur().exists())return "Ce téléphone est trop ancien pour faire tourner le cerveau dedans. Il faut un service en ligne.";try{BufferedReader r=new BufferedReader(new FileReader("/proc/cpuinfo"));String l;boolean vu=false,ok=false;while((l=r.readLine())!=null)if(l.startsWith("Features")){vu=true;ok|=l.contains("asimddp");}r.close();if(vu&&!ok)return "Le processeur de ce téléphone est trop ancien pour le cerveau. Il faut un service en ligne.";}catch(IOException e){}return "";}
 synchronized JSONObject etat()throws JSONException{
  long id=p.getLong("dl",-1),recu=0,total=TAILLE;String e="absent";boolean attente=false;
  if(id>=0){Cursor c=dm().query(new DownloadManager.Query().setFilterById(id));try{if(c!=null&&c.moveToFirst()){int s=c.getInt(c.getColumnIndex(DownloadManager.COLUMN_STATUS));recu=c.getLong(c.getColumnIndex(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));long t=c.getLong(c.getColumnIndex(DownloadManager.COLUMN_TOTAL_SIZE_BYTES));if(t>0)total=t;
    if(s==DownloadManager.STATUS_SUCCESSFUL){File f=new File(Uri.parse(c.getString(c.getColumnIndex(DownloadManager.COLUMN_LOCAL_URI))).getPath());if(bon(f)&&f.renameTo(modele())){erreur="";}else{f.delete();erreur="Le fichier reçu est abîmé. Relance l’installation.";}dm().remove(id);p.edit().remove("dl").commit();}
    else if(s==DownloadManager.STATUS_FAILED){int m=c.getInt(c.getColumnIndex(DownloadManager.COLUMN_REASON));dm().remove(id);p.edit().remove("dl").commit();erreur=m==DownloadManager.ERROR_INSUFFICIENT_SPACE?"Pas assez de place. Libère 2 Go et relance.":"Téléchargement coupé ("+m+"). Relance l’installation.";}
    else{e="cours";attente=s==DownloadManager.STATUS_PAUSED&&c.getInt(c.getColumnIndex(DownloadManager.COLUMN_REASON))==DownloadManager.PAUSED_QUEUED_FOR_WIFI||s==DownloadManager.STATUS_PENDING&&recu==0&&!p.getBoolean("mobile",false)&&((ConnectivityManager)x.getSystemService(Context.CONNECTIVITY_SERVICE)).isActiveNetworkMetered();}
   }else p.edit().remove("dl").commit();}finally{if(c!=null)c.close();}}
  if(modele().length()>MINI){e="pret";recu=total=modele().length();}
  return new JSONObject().put("etat",e).put("recu",recu).put("total",total).put("pourcent",Math.min(100,recu*100/Math.max(1,total))).put("attente",attente).put("erreur",erreur).put("ram",ram()).put("impossible",impossible());
 }
 static boolean bon(File f){if(f.length()<MINI)return false;try{FileInputStream i=new FileInputStream(f);byte[] b=new byte[4];int n=i.read(b);i.close();return n==4&&b[0]=='G'&&b[1]=='G'&&b[2]=='U'&&b[3]=='F';}catch(IOException e){return false;}}
 synchronized void telecharger(boolean mobile){
  long id=p.getLong("dl",-1);if(id>=0)dm().remove(id);File part=new File(dossier(),"cerveau.part");part.delete();erreur="";
  if(dossier().getUsableSpace()<TAILLE+500000000L){erreur="Pas assez de place. Libère 2 Go et relance.";return;}
  try{DownloadManager.Request r=new DownloadManager.Request(Uri.parse(MODELE)).setTitle("Cerveau de Nexs").setAllowedOverMetered(mobile).setAllowedOverRoaming(false).setDestinationInExternalFilesDir(x,null,"cerveau.part");p.edit().putLong("dl",dm().enqueue(r)).putBoolean("mobile",mobile).commit();}catch(Exception e){erreur="Le téléchargement n’a pas démarré.";}
 }
 synchronized void effacer(){long id=p.getLong("dl",-1);if(id>=0)dm().remove(id);p.edit().remove("dl").commit();eteindre();modele().delete();erreur="";}
 String adresse(){return "http://127.0.0.1:"+port+"/v1";}
 static boolean vivant(java.lang.Process q){if(q==null)return false;try{q.exitValue();return false;}catch(IllegalThreadStateException e){return true;}}
 /** Les gros cœurs seulement : les petits ralentissent tout. */
 static int coeurs(){int n=Runtime.getRuntime().availableProcessors(),gros=0;long min=Long.MAX_VALUE;long[] f=new long[n];for(int i=0;i<n;i++)try{BufferedReader r=new BufferedReader(new FileReader("/sys/devices/system/cpu/cpu"+i+"/cpufreq/cpuinfo_max_freq"));f[i]=Long.parseLong(r.readLine().trim());r.close();min=Math.min(min,f[i]);}catch(Exception e){return Math.max(2,Math.min(4,n/2));}for(long v:f)if(v>min)gros++;return gros==0?Math.max(2,Math.min(4,n)):Math.max(2,Math.min(6,gros));}
 synchronized String demarrer(){
  if(vivant(proc))return "";if(!pret())return "Installe d’abord le cerveau de Nexs.";
  try{ServerSocket s=new ServerSocket(0,1,InetAddress.getByName("127.0.0.1"));port=s.getLocalPort();s.close();String n=""+coeurs();synchronized(journal){journal.clear();}
   ProcessBuilder b=new ProcessBuilder(moteur().getPath(),"-m",modele().getPath(),"--host","127.0.0.1","--port",""+port,"-c","16384","-np","1","-t",n,"-tb",n,"--jinja","--no-warmup","--reasoning-budget","0").redirectErrorStream(true).directory(x.getCacheDir());
   Map<String,String> e=b.environment();e.put("LLAMA_API_KEY",cle);e.put("HOME",x.getCacheDir().getPath());e.put("TMPDIR",x.getCacheDir().getPath());e.put("LLAMA_CACHE",x.getCacheDir().getPath());final java.lang.Process q=proc=b.start();
   Thread t=new Thread(new Runnable(){public void run(){try{BufferedReader r=new BufferedReader(new InputStreamReader(q.getInputStream()));String l;while((l=r.readLine())!=null)synchronized(journal){journal.add(l);if(journal.size()>30)journal.poll();}}catch(IOException e){}}});t.setDaemon(true);t.start();
   for(long fin=SystemClock.uptimeMillis()+120000;SystemClock.uptimeMillis()<fin;Thread.sleep(300)){if(!vivant(q))return panne();HttpURLConnection c=null;try{c=(HttpURLConnection)new URL("http://127.0.0.1:"+port+"/health").openConnection();c.setConnectTimeout(1000);c.setReadTimeout(2000);if(c.getResponseCode()==200)return "";}catch(IOException w){}finally{if(c!=null)c.disconnect();}}
   eteindre();return "Le cerveau met trop de temps à démarrer. Ferme d’autres applis et réessaie.";
  }catch(Exception e){return "Le cerveau n’a pas démarré : "+e.getMessage();}
 }
 /** Message clair, avec le code et la dernière erreur pour pouvoir réparer. */
 String panne(){String c="";try{if(proc!=null)c=" code "+proc.exitValue();}catch(IllegalThreadStateException e){return "Le cerveau s’est interrompu. Réessaie.";}String d="";synchronized(journal){for(String l:journal)if(l.toLowerCase(Locale.ROOT).contains("err")||l.toLowerCase(Locale.ROOT).contains("fail"))d=l;}return "Le cerveau s’est arrêté"+c+". Ferme d’autres applis et réessaie. "+(d.length()>180?d.substring(0,180):d);}
 void eteindre(){java.lang.Process q=proc;if(q!=null)q.destroy();}
}
