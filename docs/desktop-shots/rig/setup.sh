cd /usr/local/lab
cp icon.png iwa/ 2>/dev/null; python3 png.py icon.png; cp icon.png iwa/; python3 swbn.py iwa iwa.key app.swbn | tee iwa.id
echo '{"versions":[{"version":"0.0.2","src":"http://127.0.0.1:8000/app.swbn"}]}' > iwa.json
ID=$(python3 crx3.py /usr/local/ext ext.key ext.crx); echo $ID > ext.id; echo ext $ID
cat > update.xml <<E
<?xml version='1.0' encoding='UTF-8'?><gupdate xmlns='http://www.google.com/update2/response' protocol='2.0'><app appid='$ID'><updatecheck codebase='http://127.0.0.1:8000/ext.crx' version='0.0.1'/></app></gupdate>
E
python3 - <<E
import json
ID=open('ext.id').read().strip(); WB=open('iwa.id').read().strip(); W='isolated-app://'+WB+'/'
json.dump({"policy_user":"tast-user@managedchrome.com","managed_users":["*"],"user":{
 "ExtensionInstallForcelist":[ID+";http://127.0.0.1:8000/update.xml"],
 "IncognitoModeAvailability":1,"CrostiniAllowed":False,"RestoreOnStartup":5,
 "WebAppInstallForceList":json.dumps([{"url":"http://127.0.0.1:8000/pwa/","default_launch_container":"window","create_desktop_shortcut":True}]),
 "IsolatedWebAppInstallForceList":json.dumps([{"update_manifest_url":"http://127.0.0.1:8000/iwa.json","web_bundle_id":WB}]),
 "WebAppSettings":json.dumps([{"manifest_id":W,"run_on_os_login":"run_windowed","prevent_close_after_run_on_os_login":True}])
},"sub1":{"MultiScreenCaptureAllowedForUrls":[W]}},open('policies.json','w'),indent=1)
E
umount $(readlink -f /etc/hosts); cp /etc/hosts hosts; for h in www.childline.org.uk childline.org.uk fun.example docs.example; do printf "127.0.0.1 $h\n::1 $h\n" >> hosts; done
T=$(readlink -f /etc/hosts); grep -q fun.example $T || mount --bind /usr/local/lab/hosts $T; getent hosts childline.org.uk
chmod -R a+rX /usr/local/lab /usr/local/ext
pkill -f lab/srv.py; pkill fake_dmserver; setsid python3 /usr/local/lab/srv.py >/dev/null 2>&1 </dev/null &
sleep 1; curl -s http://127.0.0.1:8000/iwa.json; getent ahostsv4 childline.org.uk; curl --resolve childline.org.uk:8000:127.0.0.1 -m 5 -s -o /dev/null -w '%{http_code}\n' http://childline.org.uk:8000/
python3 dm.py
