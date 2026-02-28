package com.mycraftserver.mcbridge.api;

import org.bukkit.entity.Player;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.logging.Logger;

public class BridgeApiClient {

    private static final Logger logger = Logger.getLogger(BridgeApiClient.class.getName());
    private final String apiUrl;
    private final String apiSecret;

    public BridgeApiClient(String apiUrl, String apiSecret) {
        this.apiUrl = apiUrl;
        this.apiSecret = apiSecret;
    }

    public boolean linkAccount(String code, String uuid, String username) {
        try {
            String body = String.format("{\"code\":\"%s\",\"uuid\":\"%s\",\"username\":\"%s\"}", code, uuid, username);
            String response = post("/mc-bridge/link", body);
            return response != null && response.contains("\"success\":true");
        } catch (Exception e) {
            logger.warning("Failed to link account: " + e.getMessage());
            return false;
        }
    }

    public void syncPlayerData(Player player) {
        try {
            double balance = 0;
            // Try to get balance from Vault if available
            String group = "default";
            
            String body = String.format(
                "{\"uuid\":\"%s\",\"balance\":%.2f,\"group\":\"%s\"}",
                player.getUniqueId().toString(), balance, group
            );
            post("/mc-bridge/player-data", body);
        } catch (Exception e) {
            logger.warning("Failed to sync player data for " + player.getName() + ": " + e.getMessage());
        }
    }

    public boolean executeCommands(String[] commands, String orderId) {
        try {
            StringBuilder cmdsJson = new StringBuilder("[");
            for (int i = 0; i < commands.length; i++) {
                cmdsJson.append("\"").append(commands[i].replace("\"", "\\\"")).append("\"");
                if (i < commands.length - 1) cmdsJson.append(",");
            }
            cmdsJson.append("]");

            String body = String.format("{\"commands\":%s,\"orderId\":\"%s\"}", cmdsJson, orderId);
            return post("/mc-bridge/delivery-confirm", body) != null;
        } catch (Exception e) {
            logger.warning("Failed to execute commands: " + e.getMessage());
            return false;
        }
    }

    private String post(String path, String body) throws IOException {
        URL url = new URL(apiUrl + path);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("POST");
        conn.setRequestProperty("Content-Type", "application/json");
        conn.setRequestProperty("X-Bridge-Secret", apiSecret);
        conn.setConnectTimeout(5000);
        conn.setReadTimeout(5000);
        conn.setDoOutput(true);

        try (OutputStream os = conn.getOutputStream()) {
            os.write(body.getBytes(StandardCharsets.UTF_8));
        }

        int responseCode = conn.getResponseCode();
        if (responseCode >= 200 && responseCode < 300) {
            try (BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                StringBuilder response = new StringBuilder();
                String line;
                while ((line = br.readLine()) != null) response.append(line);
                return response.toString();
            }
        }
        return null;
    }
}
