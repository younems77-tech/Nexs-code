package nexs;
import java.io.*;import java.net.*;import java.util.*;import org.json.*;
/** Recherche Wikipédia : le premier article en détail, les deux suivants en résumé. */
final class Wiki{
 static JSONObject lire(String u)throws Exception{HttpURLConnection c=(HttpURLConnection)new URL(u).openConnection();c.setConnectTimeout(15000);c.setReadTimeout(20000);c.setRequestProperty("User-Agent","NexsCode/0.15 (https://github.com/younems77-tech/nexs-code)");try{return new JSONObject(Nexs.lire(c.getInputStream()));}finally{c.disconnect();}}
 static JSONArray chercher(String langue,String q)throws Exception{
  String b="https://"+langue+".wikipedia.org/w/api.php?action=query&format=json&formatversion=2&prop=extracts%7Cinfo&inprop=url&explaintext=1&exlimit=";
  JSONObject r=lire(b+"3&exintro=1&generator=search&gsrlimit=3&gsrsearch="+URLEncoder.encode(q,"UTF-8")).optJSONObject("query");JSONArray out=new JSONArray();if(r==null)return out;
  List<JSONObject> l=new ArrayList<JSONObject>();JSONArray p=r.getJSONArray("pages");for(int i=0;i<p.length();i++)l.add(p.getJSONObject(i));
  Collections.sort(l,new Comparator<JSONObject>(){public int compare(JSONObject x,JSONObject y){return x.optInt("index")-y.optInt("index");}});
  for(int i=0;i<l.size();i++){JSONObject x=l.get(i);String t=x.optString("extract");if(i==0)try{t=lire(b+"1&pageids="+x.getInt("pageid")).getJSONObject("query").getJSONArray("pages").getJSONObject(0).optString("extract",t);}catch(Exception e){}
   if(t.trim().isEmpty())continue;out.put(new JSONObject().put("titre",x.getString("title")).put("url",x.getString("canonicalurl")).put("texte",t.length()>5000?t.substring(0,5000):t));}
  return out;
 }
}
