package com.mycraftserver.mcbridge;

import org.bukkit.plugin.java.JavaPlugin;
import org.bukkit.scheduler.BukkitRunnable;
import com.mycraftserver.mcbridge.commands.LinkCommand;
import com.mycraftserver.mcbridge.api.BridgeApiClient;
import com.mycraftserver.mcbridge.http.BridgeHttpServer;
import com.mycraftserver.mcbridge.listeners.PlayerListener;

public class MCBridgePlugin extends JavaPlugin {
    
    private BridgeApiClient apiClient;
    private BridgeHttpServer httpServer;

    @Override
    public void onEnable() {
        saveDefaultConfig();
        
        String apiUrl = getConfig().getString("api.url", "http://localhost:3001/api");
        String apiSecret = getConfig().getString("api.secret", "");
        int httpPort = getConfig().getInt("server.port", 8080);
        
        this.apiClient = new BridgeApiClient(apiUrl, apiSecret);
        
        // Register commands
        getCommand("link").setExecutor(new LinkCommand(this, apiClient));
        
        // Register listeners
        getServer().getPluginManager().registerEvents(new PlayerListener(this, apiClient), this);
        
        // Start HTTP server for receiving commands from API
        this.httpServer = new BridgeHttpServer(this, httpPort);
        try {
            httpServer.start();
            getLogger().info("Bridge HTTP server started on port " + httpPort);
        } catch (Exception e) {
            getLogger().severe("Failed to start HTTP server: " + e.getMessage());
        }
        
        // Start periodic player sync
        int syncInterval = getConfig().getInt("sync-interval", 60);
        new BukkitRunnable() {
            @Override
            public void run() {
                syncOnlinePlayers();
            }
        }.runTaskTimerAsynchronously(this, syncInterval * 20L, syncInterval * 20L);
        
        getLogger().info("MCBridge plugin enabled!");
    }

    @Override
    public void onDisable() {
        if (httpServer != null) {
            httpServer.stop();
        }
        getLogger().info("MCBridge plugin disabled.");
    }
    
    private void syncOnlinePlayers() {
        getServer().getOnlinePlayers().forEach(player -> {
            apiClient.syncPlayerData(player);
        });
    }
    
    public BridgeApiClient getApiClient() {
        return apiClient;
    }
}
