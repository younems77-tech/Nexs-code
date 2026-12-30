package nexs;
import android.app.*;import android.content.*;import android.net.Uri;import android.os.*;import android.speech.*;import android.speech.tts.*;import android.Manifest;import android.content.pm.PackageManager;import android.view.*;import android.webkit.*;import android.widget.*;
import java.io.*;import java.net.*;import java.util.*;import java.util.concurrent.*;import org.json.*;
/** Appli Nexs : la page de Nexs rangée dans le téléphone, avec un pont vers le cerveau choisi par la personne. */
public class Nexs extends Activity{
 static final String ORIGINE="https://nexs.local/",MAJ="https://raw.githubusercontent.com/younems77-tech/nexs-code/main/appli/version.json",APK="https://github.com/younems77-tech/nexs-code/raw/main/appli/Nexs.apk";
 WebView w;volatile String secret="";SharedPreferences pref;TextToSpeech tts;volatile boolean ttsPret;
 volatile Cerveau cerveau;int enCours;final Handler main=new Handler(Looper.getMainLooper());final Runnable dormir=new Runnable(){public void run(){if(enCours==0)cerveau.eteindre();}};
 ValueCallback<Uri[]> choix;int gardeId;String gardeTexte;
 final Map<Integer,HttpURLConnection> lignes=new ConcurrentHashMap<Integer,HttpURLConnection>();final Set<Integer> stop=Collections.newSetFromMap(new ConcurrentHashMap<Integer,Boolean>());final ExecutorService fil=Executors.newCachedThreadPool();
 @Override protected void onCreate(Bundle b){
  super.onCreate(b);pref=getSharedPreferences("cerveau",MODE_PRIVATE);getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);getWindow().setStatusBarColor(0xff0c0e14);getWindow().setNavigationBarColor(0xff0c0e14);
  cerveau=new Cerveau(this);
  w=new WebView(this);w.setBackgroundColor(0xff0c0e14);setContentView(w);WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setMediaPlaybackRequiresUserGesture(false);s.setTextZoom(100);
  w.addJavascriptInterface(new Pont(),"NexsNatif");
  w.setWebViewClient(new WebViewClient(){
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
    String u=r.getUrl().toString();if(u.startsWith("data:")||u.startsWith("blob:"))return null;
    if(u.equals(ORIGINE)&&r.isForMainFrame())try{
     String t=lire(getAssets().open("index.html"));byte[] a=new byte[24];new java.security.SecureRandom().nextBytes(a);secret=android.util.Base64.encodeToString(a,android.util.Base64.NO_WRAP|android.util.Base64.URL_SAFE);
     return new WebResourceResponse("text/html","utf-8",new ByteArrayInputStream(t.replace("@@SECRET@@",secret).getBytes("UTF-8")));
    }catch(IOException e){}
    return new WebResourceResponse("text/plain","utf-8",new ByteArrayInputStream(new byte[0])); // rien d'autre ne sort par la page
   }
   // Android 7 et plus. Seul un lien touché dans la page principale s'ouvre, jamais un lien lancé par un jeu.
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){String u=r.getUrl().toString();if(!r.isForMainFrame()||u.equals(ORIGINE))return false;if(u.startsWith("https://")&&r.hasGesture())ouvrir(u);return true;}
  });
  w.setWebChromeClient(new WebChromeClient(){
   @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> c,FileChooserParams p){
    if(choix!=null)choix.onReceiveValue(null);choix=c;Intent i=new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");List<String> m=new ArrayList<String>();for(String x:p.getAcceptTypes())for(String y:x.split(","))if(y.trim().startsWith("image/")||y.trim().startsWith("video/"))m.add(y.trim());
    if(!m.isEmpty())i.putExtra(Intent.EXTRA_MIME_TYPES,m.toArray(new String[0]));i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,p.getMode()==FileChooserParams.MODE_OPEN_MULTIPLE);
    try{startActivityForResult(i,1);}catch(ActivityNotFoundException e){choix=null;return false;}return true;
   }});
  tts=new TextToSpeech(this,new TextToSpeech.OnInitListener(){public void onInit(int r){if(r==TextToSpeech.SUCCESS&&tts!=null){tts.setLanguage(Locale.FRANCE);tts.setPitch(.94f);tts.setSpeechRate(1.08f);ttsPret=true;}}});
  w.loadUrl(ORIGINE);
 }
 @Override protected void onActivityResult(int q,int r,Intent d){
  if(q==1&&choix!=null){List<Uri> l=new ArrayList<Uri>();if(r==RESULT_OK&&d!=null){ClipData c=d.getClipData();if(c!=null)for(int i=0;i<c.getItemCount();i++)l.add(c.getItemAt(i).getUri());else if(d.getData()!=null)l.add(d.getData());}choix.onReceiveValue(l.isEmpty()?null:l.toArray(new Uri[0]));choix=null;}
  if(q==2){String t=gardeTexte;gardeTexte=null;if(t==null)return;if(r!=RESULT_OK||d==null||d.getData()==null){dire(gardeId,"fin","");return;}try{OutputStream o=getContentResolver().openOutputStream(d.getData());o.write(t.getBytes("UTF-8"));o.close();Toast.makeText(this,"Fichier gardé.",Toast.LENGTH_SHORT).show();dire(gardeId,"fin","");}catch(Exception e){dire(gardeId,"erreur","Je n’ai pas pu garder le fichier.");}}
 }
 int ecouteId=-1;SpeechRecognizer oreille;boolean voixChoisie;
 /** La meilleure voix française installée, sauf si la personne en a choisi une. */
 void belleVoix(){if(voixChoisie)return;voixChoisie=true;try{Voice m=null;for(Voice v:tts.getVoices())if("fr".equals(v.getLocale().getLanguage())&&!v.isNetworkConnectionRequired()&&!v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)&&(m==null||note(v)>note(m)))m=v;if(m!=null)tts.setVoice(m);}catch(Exception e){}}
 static int note(Voice v){return v.getQuality()+(v.getName().matches("(?i).*(-frd-|-frb-|smtm).*")?150:0);} // voix graves connues chez Google et Samsung
 void coupeMicro(){int id=ecouteId;ecouteId=-1;if(oreille!=null){oreille.cancel();oreille.destroy();oreille=null;}if(id>=0)dire(id,"fin","");}
 @Override public void onRequestPermissionsResult(int q,String[] p,int[] r){if(q!=3||ecouteId<0)return;if(r.length>0&&r[0]==PackageManager.PERMISSION_GRANTED)ecoute(true);else{int id=ecouteId;ecouteId=-1;dire(id,"erreur","Je n’ai pas le droit d’utiliser le micro. Autorise-le dans les réglages du téléphone, à la page de Nexs.");}}
 /** D'abord la reconnaissance dans le téléphone. Si elle manque, celle en ligne du téléphone. */
 void ecoute(final boolean surPlace){
  if(oreille!=null)oreille.destroy();final int id=ecouteId;if(id<0)return;oreille=SpeechRecognizer.createSpeechRecognizer(this);
  oreille.setRecognitionListener(new RecognitionListener(){long der;boolean parle;
   String t(Bundle b){ArrayList<String> l=b==null?null:b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);return l==null||l.isEmpty()?"":l.get(0);}
   void fin(String type,String v){if(ecouteId!=id)return;ecouteId=-1;dire(id,type,v);}
   public void onPartialResults(Bundle b){String x=t(b);if(!x.isEmpty()&&ecouteId==id){parle=true;dire(id,"bout",x);}}
   public void onResults(Bundle b){fin("fin",t(b));}
   public void onError(int e){if(ecouteId!=id)return;if(e==SpeechRecognizer.ERROR_NO_MATCH||e==SpeechRecognizer.ERROR_SPEECH_TIMEOUT)fin("fin","");else if(surPlace&&!parle)main.postDelayed(new Runnable(){public void run(){if(ecouteId==id)ecoute(false);}},150);else fin("erreur",e==SpeechRecognizer.ERROR_NETWORK||e==SpeechRecognizer.ERROR_NETWORK_TIMEOUT?"Ton téléphone a besoin d’Internet pour m’entendre.":"Le micro n’a pas marché (code "+e+"). Touche-moi pour réessayer.");}
   public void onRmsChanged(float v){long m=SystemClock.uptimeMillis();if(m-der>90&&ecouteId==id){der=m;dire(id,"son",""+Math.max(0,(v+2)/12));}}
   public void onReadyForSpeech(Bundle b){}public void onBeginningOfSpeech(){}public void onBufferReceived(byte[] b){}public void onEndOfSpeech(){}public void onEvent(int a,Bundle b){}});
  Intent i=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM).putExtra(RecognizerIntent.EXTRA_LANGUAGE,"fr-FR").putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS,true).putExtra("android.speech.extra.PREFER_OFFLINE",surPlace);
  oreille.startListening(i);
 }
 @Override public void onBackPressed(){w.evaluateJavascript("!!(window.NexsRetour&&NexsRetour())",new ValueCallback<String>(){public void onReceiveValue(String v){if(!"true".equals(v))moveTaskToBack(true);}});}
 @Override protected void onPause(){super.onPause();coupeMicro();w.evaluateJavascript("typeof garderVite==='function'&&garderVite()",null);if(ttsPret)tts.stop();if(enCours==0){w.onPause();main.postDelayed(dormir,120000);}}
 @Override protected void onResume(){super.onResume();main.removeCallbacks(dormir);w.onResume();}
 /** L’écran reste allumé pendant que Nexs réfléchit. */
 void actives(final int d){main.post(new Runnable(){public void run(){enCours+=d;if(enCours>0)getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);}});}
 @Override protected void onDestroy(){fil.shutdownNow();cerveau.eteindre();if(tts!=null)tts.shutdown();w.destroy();super.onDestroy();}
 void ouvrir(String u){try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(u)));}catch(ActivityNotFoundException e){Toast.makeText(this,"Aucun navigateur trouvé.",Toast.LENGTH_LONG).show();}}
 void dire(final int id,final String type,final String v){runOnUiThread(new Runnable(){public void run(){if(!isDestroyed())w.evaluateJavascript("NexsRecu("+id+",'"+type+"',"+JSONObject.quote(v)+")",null);}});}
 static String lire(InputStream i)throws IOException{ByteArrayOutputStream o=new ByteArrayOutputStream();byte[] b=new byte[16384];int n;while((n=i.read(b))>0){o.write(b,0,n);if(o.size()>30000000)throw new IOException("trop gros");}i.close();return o.toString("UTF-8");}
 /** http seulement vers une adresse de la maison : la clé ne part jamais en clair sur Internet. */
 static boolean adresseOk(String u){try{URI x=new URI(u);String h=x.getHost();if(h==null||x.getUserInfo()!=null)return false;if("https".equals(x.getScheme()))return true;return "http".equals(x.getScheme())&&h.matches("(127|10)\\.\\d+\\.\\d+\\.\\d+|192\\.168\\.\\d+\\.\\d+|172\\.(1[6-9]|2\\d|3[01])\\.\\d+\\.\\d+|localhost");}catch(Exception e){return false;}}
 /** Tant qu’aucun service en ligne n’est réglé jusqu’au bout, Nexs réfléchit dans le téléphone. */
 boolean interne(){return pref.getString("url","").isEmpty()||pref.getString("modele","").isEmpty();}
 class Pont{
  void ok(String s){if(secret.isEmpty()||!secret.equals(s))throw new SecurityException("refusé");}
  @JavascriptInterface public String etat(String s)throws JSONException{ok(s);String u=pref.getString("url","");return new JSONObject().put("url",u).put("local",interne()).put("modele",interne()?"Qwen, dans ton téléphone":pref.getString("modele","")).put("images",pref.getBoolean("images",false)).put("cle",!pref.getString("cle","").isEmpty()).put("pret",!interne()||cerveau.pret()).put("version",version()).toString();}
  @JavascriptInterface public String regler(String s,String url,String cle,String modele,boolean images){ok(s);url=url.trim().replaceAll("/+$","");if(!adresseOk(url))return "Adresse refusée. Il faut https, ou l’adresse de ton PC à la maison.";
   SharedPreferences.Editor e=pref.edit();String avant=pref.getString("url","");cle=cle.trim();if(!cle.isEmpty())e.putString("cle",cle);else if(!avant.equals(url))e.remove("cle"); // une clé ne suit jamais vers une autre adresse
   e.putString("url",url).putString("modele",modele.trim()).putBoolean("images",images).commit();return "";}
  @JavascriptInterface public void oublier(String s){ok(s);pref.edit().remove("url").remove("cle").remove("modele").remove("images").commit();}
  @JavascriptInterface public String local(String s)throws JSONException{ok(s);return cerveau.etat().toString();}
  @JavascriptInterface public void telechargerCerveau(String s,boolean mobile){ok(s);cerveau.telecharger(mobile);}
  @JavascriptInterface public void arreterCerveau(String s){ok(s);cerveau.effacer();}
  @JavascriptInterface public void chercher(String s,final int id,final String q){ok(s);fil.execute(new Runnable(){public void run(){try{JSONArray r=Wiki.chercher("fr",q);if(r.length()==0)r=Wiki.chercher("en",q);dire(id,"fin",r.toString());}catch(Exception e){dire(id,"erreur","Pas de recherche sans Internet. Je réponds avec ce que je sais.");}}});}
  @JavascriptInterface public void arreter(String s,int id){ok(s);stop.add(id);final HttpURLConnection c=lignes.remove(id);if(c!=null)fil.execute(new Runnable(){public void run(){c.disconnect();}});}
  @JavascriptInterface public void http(String s,final int id,final String chemin,final String corps){ok(s);final String u0=interne()&&!chemin.equals("/models")?"":pref.getString("url",""),k0=u0.isEmpty()?cerveau.cle:pref.getString("cle","");
   if(!chemin.equals("/chat/completions")&&!chemin.equals("/models")||!u0.isEmpty()&&!adresseOk(u0)){dire(id,"erreur","Choisis d’abord un cerveau dans Réglages.");return;}
   actives(1);fil.execute(new Runnable(){public void run(){HttpURLConnection c=null;String u=u0,k=k0;try{
    if(u.isEmpty()){String m=cerveau.demarrer();if(!m.isEmpty()){dire(id,"erreur",m);return;}if(stop.contains(id))return;u=cerveau.adresse();}
    c=(HttpURLConnection)new URL(u+chemin).openConnection();lignes.put(id,c);c.setInstanceFollowRedirects(false);c.setConnectTimeout(20000);c.setReadTimeout(u0.isEmpty()?900000:240000);if(!k.isEmpty())c.setRequestProperty("Authorization","Bearer "+k);
    if(!corps.isEmpty()){c.setRequestMethod("POST");c.setDoOutput(true);c.setRequestProperty("Content-Type","application/json");byte[] b=corps.getBytes("UTF-8");c.setFixedLengthStreamingMode(b.length);OutputStream o=c.getOutputStream();o.write(b);o.close();}
    int code=c.getResponseCode();if(code!=200){String t="";try{t=lire(c.getErrorStream());}catch(Exception e){}dire(id,"erreur",erreur(code,t));return;}
    Reader r=new InputStreamReader(c.getInputStream(),"UTF-8");char[] b=new char[8192];int n,total=0;StringBuilder a=new StringBuilder();long t=0;
    while((n=r.read(b))>0){total+=n;if(total>30000000)throw new IOException("trop long");a.append(b,0,n);long m=SystemClock.uptimeMillis();if(m-t>150){dire(id,"bout",a.toString());a.setLength(0);t=m;}}
    dire(id,"bout",a.toString());dire(id,"fin","");
   }catch(Exception e){if(!stop.remove(id))dire(id,"erreur",u0.isEmpty()?cerveau.panne():"Pas de réponse du cerveau. Vérifie Internet"+(u.startsWith("http:")?" et que ton PC est allumé.":" et réessaie."));}finally{actives(-1);lignes.remove(id);stop.remove(id);if(c!=null)c.disconnect();}}});}
  String erreur(int c,String t){if(c==401||c==403)return "Clé refusée. Vérifie-la dans Réglages.";if(c==429)return "Limite atteinte chez ce service. Attends un peu et réessaie.";if(c==404)return "Modèle ou adresse introuvable. Vérifie dans Réglages.";String m="";try{Object o=new JSONTokener(t).nextValue();if(o instanceof JSONArray)o=((JSONArray)o).get(0);Object e=((JSONObject)o).get("error");m=e instanceof JSONObject?((JSONObject)e).optString("message"):e.toString();}catch(Exception e){}return "Le cerveau a refusé ("+c+"). "+(m.length()>200?m.substring(0,200):m);}
  @JavascriptInterface public void garder(String s,final int id,final String nom,final String texte){ok(s);runOnUiThread(new Runnable(){public void run(){if(gardeTexte!=null){dire(id,"erreur","Un fichier est déjà en cours.");return;}gardeId=id;gardeTexte=texte;String m=nom.endsWith(".html")?"text/html":nom.endsWith(".json")?"application/json":nom.endsWith(".txt")?"text/plain":"application/octet-stream";try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(m).putExtra(Intent.EXTRA_TITLE,nom),2);}catch(ActivityNotFoundException e){gardeTexte=null;dire(id,"erreur","Impossible ici.");}}});}
  @JavascriptInterface public String voix(String s){ok(s);JSONArray l=new JSONArray();try{if(ttsPret)for(Voice v:tts.getVoices())if("fr".equals(v.getLocale().getLanguage())&&!v.isNetworkConnectionRequired()&&!v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED))l.put(v.getName());}catch(Exception e){}return l.toString();}
  @JavascriptInterface public void dire(String s,String t,String nom){ok(s);if(!ttsPret)return;try{for(Voice v:tts.getVoices())if(v.getName().equals(nom)){tts.setVoice(v);voixChoisie=true;}}catch(Exception e){}tts.speak(t,TextToSpeech.QUEUE_FLUSH,null,"nexs");}
  @JavascriptInterface public void direSuite(String s,String t){ok(s);if(!ttsPret)return;belleVoix();tts.speak(t,TextToSpeech.QUEUE_ADD,null,"nexs");}
  @JavascriptInterface public boolean micro(String s){ok(s);return SpeechRecognizer.isRecognitionAvailable(Nexs.this);}
  @JavascriptInterface public void ecouter(String s,final int id){ok(s);runOnUiThread(new Runnable(){public void run(){ecouteId=id;if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)!=PackageManager.PERMISSION_GRANTED)requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},3);else ecoute(true);}});}
  @JavascriptInterface public void taireMicro(String s){ok(s);runOnUiThread(new Runnable(){public void run(){coupeMicro();}});}
  @JavascriptInterface public void taire(String s){ok(s);if(ttsPret)tts.stop();}
  @JavascriptInterface public boolean parle(String s){ok(s);return ttsPret&&tts.isSpeaking();}
  @JavascriptInterface public void majour(String s,final int id){ok(s);fil.execute(new Runnable(){public void run(){try{HttpURLConnection c=(HttpURLConnection)new URL(MAJ).openConnection();c.setConnectTimeout(15000);c.setReadTimeout(15000);JSONObject j=new JSONObject(lire(c.getInputStream()));dire(id,"fin",new JSONObject().put("nom",j.getString("nom")).put("neuf",j.getInt("code")>code()).toString());}catch(Exception e){dire(id,"erreur","Je n’arrive pas à vérifier. Réessaie avec Internet.");}}});}
  @JavascriptInterface public void telecharger(String s){ok(s);runOnUiThread(new Runnable(){public void run(){ouvrir(APK);}});}
  void dire(int id,String t,String v){Nexs.this.dire(id,t,v);}
 }
 int code(){try{return getPackageManager().getPackageInfo(getPackageName(),0).versionCode;}catch(Exception e){return 0;}}
 String version(){try{return getPackageManager().getPackageInfo(getPackageName(),0).versionName;}catch(Exception e){return "";}}
}
