Ah, you want to type `drc-front` and `drc-back` directly, without `./`, just like normal Linux commands.

You need to add them to your Linux `$PATH`.

### **1. Create a local commands directory**

```
mkdir -p ~/.local/bin
```

### **2. Create symbolic links**

```
ln -sfn "$HOME/Downloads/drc-pos-crm-front/scripts/start.sh" \
  ~/.local/bin/drc-front
hash -r

ln -sfn "$HOME/Downloads/drc-pos-crm-front/scripts/autopush.sh" \
  ~/.local/bin/drc-frontpush
hash -r

```

### **3. verify

For Bash:

```
ls -l ~/.local/bin/drc-front
readlink -f ~/.local/bin/drc-front

ls -l ~/.local/bin/drc-frontpush
readlink -f ~/.local/bin/drc-frontpush
```

##execute file
```
chmod +x /home/fou/Downloads/drc-pos-crm-back/scripts/start.sh
chmod +x /home/fou/Downloads/drc-pos-crm-back/scripts/autopush.sh
```

### **4. Verify**
```
which drc-front
which drc-frontpush

```

### **5. Run directly!**
Now you can execute these commands from any directory:
## **Start Frontend**
```
drc-front
drc-frontpush "chore: add typed and validated environment configuration"

```