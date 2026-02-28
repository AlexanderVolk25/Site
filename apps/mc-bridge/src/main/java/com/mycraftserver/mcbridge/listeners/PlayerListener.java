package com.mycraftserver.mcbridge.listeners;

import org.bukkit.event.EventHandler;
import org.bukkit.event.Listener;
import org.bukkit.event.player.PlayerJoinEvent;
import org.bukkit.event.player.PlayerQuitEvent;
import org.bukkit.entity.Player;
import com.mycraftserver.mcbridge.MCBridgePlugin;
import com.mycraftserver.mcbridge.api.BridgeApiClient;

public class PlayerListener implements Listener {

    private final MCBridgePlugin plugin;
    private final BridgeApiClient apiClient;

    public PlayerListener(MCBridgePlugin plugin, BridgeApiClient apiClient) {
        this.plugin = plugin;
        this.apiClient = apiClient;
    }

    @EventHandler
    public void onPlayerJoin(PlayerJoinEvent event) {
        Player player = event.getPlayer();
        plugin.getServer().getScheduler().runTaskAsynchronously(plugin, () -> {
            apiClient.syncPlayerData(player);
        });
    }

    @EventHandler
    public void onPlayerQuit(PlayerQuitEvent event) {
        Player player = event.getPlayer();
        plugin.getServer().getScheduler().runTaskAsynchronously(plugin, () -> {
            apiClient.syncPlayerData(player);
        });
    }
}
