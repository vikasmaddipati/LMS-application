<?php
header("Content-Type: text/plain");
echo "=== CURRENT PROCESSES ===\n";
echo shell_exec("/bin/ps -u lmszeros -o pid,ppid,stat,%cpu,%mem,cmd 2>&1");

echo "\n=== KILLING NODE PROCESSES ===\n";
echo shell_exec("/usr/bin/pkill -9 -u lmszeros -f node 2>&1");
echo shell_exec("/usr/bin/killall -9 node 2>&1");

echo "\n=== PROCESSES AFTER KILL ===\n";
echo shell_exec("/bin/ps -u lmszeros -o pid,ppid,stat,%cpu,%mem,cmd 2>&1");
