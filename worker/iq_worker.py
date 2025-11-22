#!/usr/bin/env python3
import sys, json, time

def main():
    try:
        raw = sys.stdin.read()
        data = json.loads(raw)

        email = data.get('email')
        password = data.get('password')

        time.sleep(1)
        print(json.dumps({
            "status": "ok",
            "email": email,
            "logged_at": int(time.time())
        }))

    except Exception as e:
        sys.stderr.write(str(e))
        sys.exit(1)

if __name__ == '__main__':
    main()
