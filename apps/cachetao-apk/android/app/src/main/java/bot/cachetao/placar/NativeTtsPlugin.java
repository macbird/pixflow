package bot.cachetao.placar;

import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@CapacitorPlugin(name = "NativeTts")
public class NativeTtsPlugin extends Plugin {
  private TextToSpeech tts;
  private String activeEngine = "";
  private boolean ready = false;
  private final List<PluginCall> pendingSpeak = new ArrayList<>();

  private String engineLabel(String pkg) {
    if (pkg == null) return "Sistema";
    String p = pkg.toLowerCase(Locale.US);
    if (p.contains("google")) return "Google";
    if (p.contains("samsung")) return "Samsung";
    if (p.contains("huawei")) return "Huawei";
    if (p.contains("pico")) return "Pico";
    try {
      PackageManager pm = getContext().getPackageManager();
      CharSequence label = pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0));
      if (label != null && label.length() > 0) return label.toString();
    } catch (Exception ignored) {}
    return pkg;
  }

  private List<ResolveInfo> queryEngines() {
    Intent intent = new Intent(TextToSpeech.Engine.INTENT_ACTION_TTS_SERVICE);
    PackageManager pm = getContext().getPackageManager();
    // MATCH_DEFAULT_ONLY às vezes esconde o Samsung se o Google for o padrão
    List<ResolveInfo> list = pm.queryIntentServices(intent, PackageManager.MATCH_ALL);
    if (list == null || list.isEmpty()) {
      list = pm.queryIntentServices(intent, 0);
    }
    return list != null ? list : new ArrayList<>();
  }

  @PluginMethod
  public void getEngines(PluginCall call) {
    JSArray arr = new JSArray();
    try {
      for (ResolveInfo info : queryEngines()) {
        if (info.serviceInfo == null) continue;
        String pkg = info.serviceInfo.packageName;
        JSObject row = new JSObject();
        row.put("engine", pkg);
        row.put("label", engineLabel(pkg));
        arr.put(row);
      }
    } catch (Exception e) {
      call.reject("Falha ao listar mecanismos: " + e.getMessage());
      return;
    }
    JSObject ret = new JSObject();
    ret.put("engines", arr);
    call.resolve(ret);
  }

  @PluginMethod
  public void getVoices(PluginCall call) {
    call.setKeepAlive(true);
    final String wantEngine = call.getString("engine", "");
    // Inicializa temporário por engine pra listar vozes
    listVoicesForEngine(wantEngine, call);
  }

  private void listVoicesForEngine(String engine, PluginCall call) {
    final TextToSpeech[] holder = new TextToSpeech[1];
    TextToSpeech.OnInitListener listener = status -> {
      if (status != TextToSpeech.SUCCESS || holder[0] == null) {
        call.reject("Não foi possível iniciar o TTS" + (engine.isEmpty() ? "" : " (" + engine + ")"));
        return;
      }
      try {
        JSArray arr = new JSArray();
        Set<Voice> voices = holder[0].getVoices();
        if (voices != null) {
          for (Voice v : voices) {
            Locale loc = v.getLocale();
            String lang = loc != null ? loc.toLanguageTag() : "";
            if (!(lang.toLowerCase(Locale.US).startsWith("pt") || lang.toLowerCase(Locale.US).startsWith("pt-"))) {
              // ainda inclui se name/locale parecer pt
              String name = v.getName() != null ? v.getName() : "";
              if (!name.toLowerCase(Locale.US).contains("pt") && !name.toLowerCase(Locale.US).contains("brasil")
                  && !name.toLowerCase(Locale.US).contains("portugal")) {
                continue;
              }
            }
            JSObject row = new JSObject();
            String eng = engine == null || engine.isEmpty() ? activeOrDefault(holder[0]) : engine;
            row.put("engine", eng);
            row.put("engineLabel", engineLabel(eng));
            row.put("name", v.getName());
            row.put("lang", lang);
            row.put("voiceURI", eng + "::" + v.getName());
            String label = engineLabel(eng) + " · " + prettyLang(lang);
            if (v.getName() != null && !v.getName().isEmpty()) {
              String shortName = shortVoiceName(v.getName(), lang);
              if (shortName != null) label = engineLabel(eng) + " · " + shortName;
            }
            row.put("label", label);
            arr.put(row);
          }
        }
        // Se filtro pt zerou, devolve todas
        if (arr.length() == 0 && voices != null) {
          for (Voice v : voices) {
            Locale loc = v.getLocale();
            String lang = loc != null ? loc.toLanguageTag() : "";
            JSObject row = new JSObject();
            String eng = engine == null || engine.isEmpty() ? activeOrDefault(holder[0]) : engine;
            row.put("engine", eng);
            row.put("engineLabel", engineLabel(eng));
            row.put("name", v.getName());
            row.put("lang", lang);
            row.put("voiceURI", eng + "::" + v.getName());
            row.put("label", engineLabel(eng) + " · " + (v.getName() != null ? v.getName() : lang));
            arr.put(row);
          }
        }
        JSObject ret = new JSObject();
        ret.put("voices", arr);
        call.resolve(ret);
      } catch (Exception e) {
        call.reject("Falha ao listar vozes: " + e.getMessage());
      } finally {
        try { holder[0].shutdown(); } catch (Exception ignored) {}
      }
    };

    if (engine != null && !engine.isEmpty()) {
      holder[0] = new TextToSpeech(getContext(), listener, engine);
    } else {
      holder[0] = new TextToSpeech(getContext(), listener);
    }
  }

  private String activeOrDefault(TextToSpeech t) {
    try {
      String d = t.getDefaultEngine();
      if (d != null && !d.isEmpty()) return d;
    } catch (Exception ignored) {}
    return "";
  }

  private String prettyLang(String lang) {
    if (lang == null) return "";
    String l = lang.replace('_', '-');
    if (l.toLowerCase(Locale.US).startsWith("pt-br")) return "Português (Brasil)";
    if (l.toLowerCase(Locale.US).startsWith("pt-pt")) return "Português (Portugal)";
    if (l.toLowerCase(Locale.US).startsWith("pt")) return "Português";
    return l;
  }

  private String shortVoiceName(String name, String lang) {
    if (name == null) return null;
    // tenta extrair "Voz 1" etc.
    String n = name.toLowerCase(Locale.US);
    if (n.contains("voice") || n.matches(".*\\bx-?\\w+.*")) {
      // muitos nomes Google: pt-br-x-pfs-local — mostra idioma + trecho
      return prettyLang(lang) + " (" + name.replaceAll("^.*?(?=x-|[Vv]oz)", "").trim() + ")";
    }
    return prettyLang(lang) + " · " + name;
  }

  @PluginMethod
  public void getAllVoices(PluginCall call) {
    call.setKeepAlive(true);
    // Lista vozes de todos os mecanismos (Google + Samsung etc.)
    List<ResolveInfo> engines = queryEngines();
    if (engines == null || engines.isEmpty()) {
      listVoicesForEngine("", call);
      return;
    }
    JSArray all = new JSArray();
    collectFromEngines(engines, 0, all, call);
  }

  private void collectFromEngines(List<ResolveInfo> engines, int index, JSArray acc, PluginCall call) {
    if (index >= engines.size()) {
      JSObject ret = new JSObject();
      ret.put("voices", acc);
      call.resolve(ret);
      return;
    }
    ResolveInfo info = engines.get(index);
    if (info.serviceInfo == null) {
      collectFromEngines(engines, index + 1, acc, call);
      return;
    }
    final String eng = info.serviceInfo.packageName;
    final TextToSpeech[] holder = new TextToSpeech[1];
    holder[0] = new TextToSpeech(getContext(), status -> {
      try {
        if (status == TextToSpeech.SUCCESS && holder[0] != null) {
          // Alguns engines (Samsung) só expõem vozes depois de setLanguage
          try { holder[0].setLanguage(new Locale("pt", "BR")); } catch (Exception ignored) {}
          Set<Voice> voices = holder[0].getVoices();
          int added = 0;
          if (voices != null) {
            for (Voice v : voices) {
              Locale loc = v.getLocale();
              String lang = loc != null ? loc.toLanguageTag() : "";
              String langLow = lang.toLowerCase(Locale.US).replace('_', '-');
              String nameLow = v.getName() != null ? v.getName().toLowerCase(Locale.US) : "";
              boolean isPt = langLow.startsWith("pt") || langLow.startsWith("por")
                  || nameLow.contains("pt-br") || nameLow.contains("portuguese")
                  || nameLow.contains("brasil") || nameLow.contains("brazil");
              if (!isPt) continue;
              JSObject row = new JSObject();
              row.put("engine", eng);
              row.put("engineLabel", engineLabel(eng));
              row.put("name", v.getName());
              row.put("lang", lang.isEmpty() ? "pt-BR" : lang);
              row.put("voiceURI", eng + "::" + v.getName());
              row.put("label", engineLabel(eng) + " · " + prettyLang(lang.isEmpty() ? "pt-BR" : lang)
                  + (v.getName() != null ? " · " + v.getName() : ""));
              acc.put(row);
              added++;
            }
          }
          // Engine instalado sem voz pt listada: ainda oferece o padrão do mecanismo
          if (added == 0) {
            JSObject row = new JSObject();
            row.put("engine", eng);
            row.put("engineLabel", engineLabel(eng));
            row.put("name", "");
            row.put("lang", "pt-BR");
            row.put("voiceURI", eng + "::");
            row.put("label", engineLabel(eng) + " · Português (Brasil) · padrão");
            acc.put(row);
          }
        }
      } catch (Exception ignored) {
      } finally {
        try { if (holder[0] != null) holder[0].shutdown(); } catch (Exception ignored) {}
        collectFromEngines(engines, index + 1, acc, call);
      }
    }, eng);
  }

  private void ensureTts(String engine, Runnable onReady, PluginCall failCall) {
    String eng = engine == null ? "" : engine;
    if (tts != null && ready && eng.equals(activeEngine)) {
      onReady.run();
      return;
    }
    if (tts != null) {
      try { tts.stop(); } catch (Exception ignored) {}
      try { tts.shutdown(); } catch (Exception ignored) {}
      tts = null;
      ready = false;
    }
    activeEngine = eng;
    TextToSpeech.OnInitListener init = status -> {
      ready = status == TextToSpeech.SUCCESS;
      if (!ready) {
        if (failCall != null) failCall.reject("TTS não iniciou");
        return;
      }
      tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
        @Override public void onStart(String utteranceId) {}
        @Override public void onDone(String utteranceId) {
          bridge.getActivity().runOnUiThread(() -> {
            if (!pendingSpeak.isEmpty()) {
              PluginCall c = pendingSpeak.remove(0);
              c.resolve();
            }
          });
        }
        @Override public void onError(String utteranceId) {
          bridge.getActivity().runOnUiThread(() -> {
            if (!pendingSpeak.isEmpty()) {
              PluginCall c = pendingSpeak.remove(0);
              c.reject("Erro ao falar");
            }
          });
        }
      });
      onReady.run();
    };
    if (!eng.isEmpty()) tts = new TextToSpeech(getContext(), init, eng);
    else tts = new TextToSpeech(getContext(), init);
  }

  @PluginMethod
  public void speak(PluginCall call) {
    String text = call.getString("text", "");
    if (text == null || text.trim().isEmpty()) {
      call.reject("Texto vazio");
      return;
    }
    call.setKeepAlive(true);
    String engine = call.getString("engine", "");
    String voiceName = call.getString("voice", "");
    String lang = call.getString("lang", "pt-BR");
    float rate = call.getFloat("rate", 1.0f);

    ensureTts(engine, () -> {
      try {
        if (voiceName != null && !voiceName.isEmpty() && tts.getVoices() != null) {
          for (Voice v : tts.getVoices()) {
            if (voiceName.equals(v.getName())) {
              tts.setVoice(v);
              break;
            }
          }
        } else if (lang != null && !lang.isEmpty()) {
          String[] parts = lang.replace('_', '-').split("-");
          Locale loc = parts.length >= 2 ? new Locale(parts[0], parts[1]) : new Locale(parts[0]);
          tts.setLanguage(loc);
        }
        tts.setSpeechRate(Math.max(0.5f, Math.min(2.0f, rate)));
        String id = UUID.randomUUID().toString();
        pendingSpeak.add(call);
        Bundle params = new Bundle();
        int result = tts.speak(text, TextToSpeech.QUEUE_FLUSH, params, id);
        if (result != TextToSpeech.SUCCESS) {
          pendingSpeak.remove(call);
          call.reject("Falha ao enfileirar fala");
        }
      } catch (Exception e) {
        call.reject("Erro: " + e.getMessage());
      }
    }, call);
  }

  @PluginMethod
  public void stop(PluginCall call) {
    try {
      if (tts != null) tts.stop();
      for (PluginCall c : pendingSpeak) {
        try { c.resolve(); } catch (Exception ignored) {}
      }
      pendingSpeak.clear();
    } catch (Exception ignored) {}
    call.resolve();
  }

  @Override
  protected void handleOnDestroy() {
    if (tts != null) {
      try { tts.stop(); } catch (Exception ignored) {}
      try { tts.shutdown(); } catch (Exception ignored) {}
      tts = null;
    }
    super.handleOnDestroy();
  }
}
