Ah, you want to type `drc-front` and `drc-back` directly, without `./`, just like normal Linux commands.

You need to add them to your Linux `$PATH`.

### **1. Create a local commands directory**

```
mkdir -p ~/.local/bin
```

### **2. Create symbolic links**

```
ln -sfn "$HOME/Downloads/drc-pos-crm-front/script/start.sh" \
  ~/.local/bin/drc-start

ln -sfn "$HOME/Downloads/drc-pos-crm-front/script/autopush.sh" \
  ~/.local/bin/drc-push

hash -r

```

### **3. verify

For Bash:

```
ls -l ~/.local/bin/drc-start
readlink -f ~/.local/bin/drc-start

ls -l ~/.local/bin/drc-push
readlink -f ~/.local/bin/drc-push
```

##execute file
```
chmod +x /home/fou/Downloads/drc-pos-crm-back/script/start.sh
chmod +x /home/fou/Downloads/drc-pos-crm-back/script/autopush.sh
```

### **4. Verify**
```
which drc-start
which drc-push

```

### **5. Run directly!**
Now you can execute these commands from any directory:
## **Start Frontend**
```
drc-start
```