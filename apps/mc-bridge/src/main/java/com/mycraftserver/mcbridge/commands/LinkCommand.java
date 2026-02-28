package com.mycraftserver.mcbridge.commands;

import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.entity.Player;
import com.mycraftserver.mcbridge.MCBridgePlugin;
import com.mycraftserver.mcbridge.api.BridgeApiClient;

public class LinkCommand implements CommandExecutor {

    private final MCBridgePlugin plugin;
    private final BridgeApiClient apiClient;

    public LinkCommand(MCBridgePlugin plugin, BridgeApiClient apiClient) {
        this.plugin = plugin;
        this.apiClient = apiClient;
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage("§cЭта команда только для игроков!");
            return true;
        }

        if (args.length < 1) {
            player.sendMessage("§eИспользование: §f/link §6<код>");
            player.sendMessage("§7Получите код на сайте в личном кабинете.");
            return true;
        }

        String code = args[0].toUpperCase();
        player.sendMessage("§7Проверяем код...");

        plugin.getServer().getScheduler().runTaskAsynchronously(plugin, () -> {
            boolean success = apiClient.linkAccount(code, player.getUniqueId().toString(), player.getName());
            plugin.getServer().getScheduler().runTask(plugin, () -> {
                if (success) {
                    player.sendMessage("§a✓ Аккаунт успешно привязан к сайту!");
                    player.sendMessage("§7Теперь вы можете получать привилегии через магазин.");
                } else {
                    player.sendMessage("§c✗ Неверный или истёкший код.");
                    player.sendMessage("§7Получите новый код на сайте в личном кабинете.");
                }
            });
        });

        return true;
    }
}
