package cc.felipegodoy.hawallpaper;

import android.content.SharedPreferences;
import android.util.AtomicFile;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import org.json.JSONTokener;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import java.io.BufferedInputStream;
import java.io.Closeable;
import java.io.DataInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URI;
import java.net.URL;
import java.net.URLDecoder;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.UUID;

import static java.nio.charset.StandardCharsets.UTF_8;

final class SetupServer extends Thread implements Closeable {
    private final InetAddress ip;
    private final SharedPreferences prefs;
    private final SetupActivity activity;
    private volatile ServerSocket listener;
    private final ExecutorService workers = Executors.newFixedThreadPool(4);
    private static final String[] ATTRIBUTES = {"temperature", "current_temperature", "humidity",
            "friendly_name", "device_class", "unit_of_measurement", "entity_id", "rgb_color", "color_mode"};
    private String path;

    SetupServer(InetAddress ip, SharedPreferences prefs, SetupActivity activity) {
        this.ip = ip;
        this.prefs = prefs;
        this.activity = activity;
    }

    @Override
    public void run() {
        try (ServerSocket socket = new ServerSocket(0, 8, ip)) {
            listener = socket;
            if (isInterrupted()) return;
            SecureRandom random = new SecureRandom();
            path = "/" + new UUID(random.nextLong(), random.nextLong()).toString().replace("-", "");
            activity.ready(this, "http://" + ip.getHostAddress() + ":" + socket.getLocalPort() + path);
            synchronized (this) {
                String base = prefs.getString("url", ""), token = prefs.getString("token", "");
                if (!workers.isShutdown() && !base.isEmpty() && !token.isEmpty())
                    workers.execute(() -> {
                        String error = fetch(base, token, null);
                        synchronized (this) {
                            // Si mientras tanto se guardó otra conexión, este resultado ya no vale.
                            if (base.equals(prefs.getString("url", "")) && token.equals(prefs.getString("token", "")))
                                activity.checked(this, error);
                        }
                    });
            }
            while (!isInterrupted()) {
                Socket connection = socket.accept();
                synchronized (this) {
                    if (workers.isShutdown()) {
                        connection.close();
                        return;
                    }
                    workers.execute(() -> {
                        try (Socket client = connection) {
                            if (workers.isShutdown()) return;
                            client.setSoTimeout(5000);
                            handle(client);
                        } catch (IOException | JSONException | RuntimeException ignored) {
                            // A failed request must not end the setup session.
                        }
                    });
                }
            }
        } catch (Exception ignored) {
            if (!isInterrupted()) activity.failed(this);
        } finally {
            workers.shutdown();
        }
    }

    @Override
    public synchronized void close() {
        interrupt();
        workers.shutdown();
        try { if (listener != null) listener.close(); } catch (IOException ignored) {}
    }

    private void handle(Socket socket) throws IOException, JSONException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(socket.getInputStream()));
        OutputStream out = socket.getOutputStream();
        byte[] headers = new byte[8192];
        int n = 0, tail = 0;
        while (tail != 0x0d0a0d0a) {
            if (n == headers.length) {
                send(out, "431 Request Header Fields Too Large", "");
                return;
            }
            int b = in.readUnsignedByte();
            headers[n++] = (byte) b;
            tail = (tail << 8) | b;
        }
        String[] lines = new String(headers, 0, n, UTF_8).split("\r\n");
        String[] request = lines[0].split(" ", 3);
        if (request.length != 3 || request[1].length() < path.length() ||
                !MessageDigest.isEqual(path.getBytes(UTF_8), request[1].substring(0, path.length()).getBytes(UTF_8))) {
            send(out, "404 Not Found", "");
            return;
        }
        String route = request[1].substring(path.length());
        if ("GET".equals(request[0])) {
            if (route.equals("/datos")) {
                send(out, "200 OK", datos().toString());
            } else if (route.equals("/plano")) {
                String plano = HouseView.plano(activity);
                send(out, "200 OK", plano == null ? "null" : plano);
            } else if (route.isEmpty() || route.equals("/setup.js") || route.equals("/casa.js") || route.equals("/idiomas.js")) {
                String file = route.isEmpty() ? "setup.html" : route.substring(1);
                try (InputStream asset = activity.getAssets().open(file)) {
                    byte[] body = read(asset);
                    // La página no termina en "/": sus rutas relativas necesitan el código.
                    if (route.isEmpty()) body = new String(body, UTF_8).replace("CODIGO", path.substring(1)).getBytes(UTF_8);
                    send(out, "200 OK", route.isEmpty() ? "text/html" : "text/javascript", body);
                }
            } else {
                send(out, "404 Not Found", "");
            }
            return;
        }
        boolean preview = route.equals("/vista");
        boolean config = preview || route.equals("/config");
        boolean plano = route.equals("/plano");
        if (!"POST".equals(request[0]) || !(config || plano || route.equals("/conectar"))) {
            send(out, "404 Not Found", "");
            return;
        }
        String type = config || plano ? "application/json" : "application/x-www-form-urlencoded";
        String error = config || plano ? activity.getString(R.string.save_failed) : activity.getString(R.string.check_connection);
        int limit = plano ? 8 * 1024 * 1024 : config ? 32768 : 8192;
        int length = -1;
        boolean encoded = false;
        for (int i = 1; i < lines.length; i++) {
            String[] header = lines[i].split(":", 2);
            if (header.length != 2 || header[0].equalsIgnoreCase("Transfer-Encoding")) {
                reply(out, "400 Bad Request", error);
                return;
            }
            String value = header[1].trim();
            if (header[0].equalsIgnoreCase("Content-Length")) {
                if (length >= 0 || !value.matches("[0-9]{1,9}")) {
                    reply(out, "400 Bad Request", error);
                    return;
                }
                length = Integer.parseInt(value);
            } else if (header[0].equalsIgnoreCase("Content-Type")) {
                encoded = value.split(";", 2)[0].trim().equalsIgnoreCase(type);
            }
        }
        if (length < 0 || length > limit || !encoded) {
            reply(out, length < 0 ? "411 Length Required" :
                    length > limit ? "413 Payload Too Large" : "415 Unsupported Media Type", error);
            return;
        }
        byte[] body = new byte[length];
        in.readFully(body);
        String value = new String(body, UTF_8);
        String failure = plano ? usePlano(value) : config ? useConfig(value, !preview) : connect(value);
        reply(out, failure == null ? "200 OK" : "400 Bad Request", failure);
    }

    /** La página ya revisó el contenido y el salvapantallas lo vuelve a limpiar; aquí basta con que sea JSON. */
    private synchronized String usePlano(String value) {
        AtomicFile file = new AtomicFile(new File(activity.getFilesDir(), HouseView.PLANO));
        FileOutputStream out = null;
        try {
            new JSONObject(value);
            if (workers.isShutdown()) return activity.getString(R.string.save_failed);
            synchronized (HouseView.class) { // no leerlo a medio escribir
                out = file.startWrite();
                out.write(value.getBytes(UTF_8));
                file.finishWrite(out);
            }
            activity.closePreview(this); // la próxima vista lo lee de nuevo
            return null;
        } catch (IOException | JSONException invalid) {
            if (out != null) file.failWrite(out);
            return activity.getString(R.string.save_failed);
        }
    }

    private synchronized String useConfig(String value, boolean save) {
        try {
            JSONTokener parser = new JSONTokener(value);
            JSONObject object = new JSONObject(parser);
            if (parser.nextClean() == 0 && !workers.isShutdown() &&
                    (!save || prefs.edit().putString("config", object.toString()).commit())) {
                activity.preview(this, object.toString(), object.toString().equals(prefs.getString("config", null)));
                return null;
            }
        } catch (JSONException ignored) {}
        return activity.getString(R.string.save_failed);
    }

    private String connect(String body) throws IOException {
        String url = "", token = "";
        try {
            for (String field : body.split("&")) {
                String[] pair = field.split("=", 2);
                if (pair.length != 2) continue;
                String key = URLDecoder.decode(pair[0], "UTF-8");
                String value = URLDecoder.decode(pair[1], "UTF-8").trim();
                if ("url".equals(key)) url = value;
                if ("token".equals(key)) token = value;
            }
        } catch (IllegalArgumentException invalid) {
            return activity.getString(R.string.check_connection);
        }
        String base = baseUrl(url);
        if (base == null) return activity.getString(R.string.check_connection);
        boolean reuse = token.isEmpty();
        if (reuse) {
            synchronized (this) {
                if (!base.equals(prefs.getString("url", ""))) return activity.getString(R.string.check_connection);
                token = prefs.getString("token", "");
            }
        }
        if (token.isEmpty() || token.codePoints().anyMatch(c ->
                Character.isISOControl(c) || Character.isWhitespace(c) || Character.isSpaceChar(c))) return activity.getString(R.string.check_connection);
        String error = fetch(base, token, null);
        if (error != null) return error;
        synchronized (this) {
            if (workers.isShutdown()) return activity.getString(R.string.save_failed);
            if (reuse && (!base.equals(prefs.getString("url", "")) ||
                    !token.equals(prefs.getString("token", "")))) return activity.getString(R.string.check_connection);
            SharedPreferences.Editor edit = prefs.edit().putString("url", base).putString("token", token);
            if (!base.equals(prefs.getString("url", ""))) edit.remove("config");
            if (!edit.commit()) return activity.getString(R.string.save_failed);
            activity.checked(this, null);
            activity.closePreview(this);
            return null;
        }
    }

    private static String baseUrl(String value) {
        try {
            URI uri = URI.create(value);
            String scheme = uri.getScheme();
            if (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme)) return null;
            if (uri.getHost() == null || uri.getUserInfo() != null || uri.getPort() > 65535) return null;
            return scheme.toLowerCase(java.util.Locale.ROOT) + "://" + uri.getHost() + (uri.getPort() < 0 ? "" : ":" + uri.getPort());
        } catch (IllegalArgumentException invalid) {
            return null;
        }
    }

    private JSONObject datos() throws JSONException {
        String base, token, config;
        synchronized (this) {
            base = prefs.getString("url", "");
            token = prefs.getString("token", "");
            config = prefs.getString("config", null);
        }
        JSONObject result = new JSONObject().put("url", base).put("conectado", false)
                .put("config", config == null ? JSONObject.NULL : new JSONObject(config))
                .put("entidades", new JSONArray());
        if (!base.isEmpty() && !token.isEmpty()) {
            String error = fetch(base, token, result);
            if (error != null) result.put("error", error);
        }
        return result;
    }

    private String fetch(String base, String token, JSONObject result) {
        HttpURLConnection probe = null;
        try {
            probe = (HttpURLConnection) new URL(base + (result == null ? "/api/" : "/api/states")).openConnection();
            probe.setInstanceFollowRedirects(false);
            probe.setConnectTimeout(5000);
            probe.setReadTimeout(result == null ? 5000 : 15000);
            probe.setUseCaches(false);
            probe.setRequestProperty("Authorization", "Bearer " + token);
            int code = probe.getResponseCode();
            if (code == 401) return activity.getString(R.string.token_rejected);
            if (code != 200) return activity.getString(R.string.connect_failed);
            if (result != null) {
                try (InputStream in = probe.getInputStream()) {
                    JSONArray states = new JSONArray(new String(read(in), UTF_8));
                    JSONArray entities = new JSONArray();
                    for (int i = 0; i < states.length(); i++) {
                        JSONObject state = states.getJSONObject(i);
                        String id = state.getString("entity_id");
                        JSONObject attrs = state.optJSONObject("attributes");
                        if (attrs == null) attrs = new JSONObject();
                        entities.put(new JSONObject().put("id", id)
                                .put("nombre", attrs.isNull("friendly_name") ? id : attrs.getString("friendly_name"))
                                .put("clase", attrs.isNull("device_class") ? "" : attrs.getString("device_class"))
                                .put("unidad", attrs.isNull("unit_of_measurement") ? "" : attrs.getString("unit_of_measurement"))
                                .put("estado", state.getString("state"))
                                .put("atributos", new JSONObject(attrs, ATTRIBUTES)));
                    }
                    result.put("entidades", entities).put("conectado", true);
                }
            }
            return null;
        } catch (IOException | JSONException | RuntimeException ignored) {
            return activity.getString(R.string.connect_failed);
        } finally {
            if (probe != null) probe.disconnect();
        }
    }

    private static byte[] read(InputStream in) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        byte[] buffer = new byte[8192];
        int count;
        while ((count = in.read(buffer)) != -1) {
            if (bytes.size() + count > 16 * 1024 * 1024) throw new IOException();
            bytes.write(buffer, 0, count);
        }
        return bytes.toByteArray();
    }

    private static void reply(OutputStream out, String status, String error) throws IOException {
        send(out, status, error == null ? "{\"ok\":true}" : "{\"error\":" + JSONObject.quote(error) + "}");
    }

    private static void send(OutputStream out, String status, String json) throws IOException {
        send(out, status, "application/json", json.getBytes(UTF_8));
    }

    private static void send(OutputStream out, String status, String type, byte[] body) throws IOException {
        out.write(("HTTP/1.1 " + status + "\r\nContent-Type: " + type + "; charset=utf-8\r\nContent-Length: "
                + body.length + "\r\nConnection: close\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer\r\n"
                + "Content-Security-Policy: default-src 'none'; script-src 'self'; connect-src 'self';"
                + " style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'\r\n"
                + "X-Content-Type-Options: nosniff\r\n\r\n").getBytes(UTF_8));
        out.write(body);
    }
}
