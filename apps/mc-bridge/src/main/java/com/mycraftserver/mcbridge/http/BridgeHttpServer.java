package com.mycraftserver.mcbridge.http;

import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpExchange;
import org.bukkit.Bukkit;
import com.mycraftserver.mcbridge.MCBridgePlugin;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.logging.Logger;

public class BridgeHttpServer {

    private final MCBridgePlugin plugin;
    private final int port;
    private HttpServer server;
    private static final Logger logger = Logger.getLogger(BridgeHttpServer.class.getName());

    public BridgeHttpServer(MCBridgePlugin plugin, int port) {
        this.plugin = plugin;
        this.port = port;
    }

    public void start() throws IOException {
        // Binds to all interfaces so the API container can reach this server in Docker;
        // access is protected by X-Bridge-Secret header verification.
        server = HttpServer.create(new InetSocketAddress("0.0.0.0", port), 0);
        server.createContext("/execute", this::handleExecute);
        server.createContext("/health", this::handleHealth);
        server.start();
    }

    public void stop() {
        if (server != null) {
            server.stop(0);
        }
    }

    private void handleExecute(HttpExchange exchange) throws IOException {
        if (!exchange.getRequestMethod().equals("POST")) {
            sendResponse(exchange, 405, "{\"error\":\"Method not allowed\"}");
            return;
        }

        String secret = plugin.getConfig().getString("api.secret", "");
        String reqSecret = exchange.getRequestHeaders().getFirst("X-Bridge-Secret");
        if (!secret.equals(reqSecret)) {
            sendResponse(exchange, 401, "{\"error\":\"Unauthorized\"}");
            return;
        }

        String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
        
        // Parse orderId and commands from JSON (simple parsing without external deps)
        String orderId = extractJsonString(body, "orderId");
        String[] commands = extractJsonArray(body, "commands");

        if (commands != null && commands.length > 0) {
            final String finalOrderId = orderId;
            plugin.getServer().getScheduler().runTask(plugin, () -> {
                for (String cmd : commands) {
                    try {
                        Bukkit.dispatchCommand(Bukkit.getConsoleSender(), cmd);
                    } catch (Exception e) {
                        logger.warning("Failed to execute command: " + cmd + " - " + e.getMessage());
                    }
                }
                // Notify API of successful delivery
                plugin.getServer().getScheduler().runTaskAsynchronously(plugin, () -> {
                    boolean confirmed = plugin.getApiClient().executeCommands(commands, finalOrderId);
                    if (!confirmed) {
                        logger.warning("Delivery confirmation failed for orderId: " + finalOrderId);
                    }
                });
            });
        }

        sendResponse(exchange, 200, "{\"ok\":true}");
    }

    private void handleHealth(HttpExchange exchange) throws IOException {
        sendResponse(exchange, 200, "{\"status\":\"ok\",\"players\":" + Bukkit.getOnlinePlayers().size() + "}");
    }

    private void sendResponse(HttpExchange exchange, int code, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json");
        exchange.sendResponseHeaders(code, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private String extractJsonString(String json, String key) {
        String search = "\"" + key + "\":\"";
        int start = json.indexOf(search);
        if (start < 0) return "";
        start += search.length();
        int end = json.indexOf("\"", start);
        return end > start ? json.substring(start, end) : "";
    }

    private String[] extractJsonArray(String json, String key) {
        String search = "\"" + key + "\":[";
        int start = json.indexOf(search);
        if (start < 0) return new String[0];
        start += search.length();
        int end = json.indexOf("]", start);
        if (end < 0) return new String[0];
        String arr = json.substring(start, end);
        return Arrays.stream(arr.split(","))
            .map(s -> s.trim().replaceAll("^\"|\"$", ""))
            .filter(s -> !s.isEmpty())
            .toArray(String[]::new);
    }
}
