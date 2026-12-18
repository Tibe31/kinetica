"""Local-only HTTP interface. Serves the built guide, never the source or ONNX."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import hashlib
import json
import math
import mimetypes
import threading
import webbrowser
import sys
import numpy as np
from urllib.parse import urlsplit,unquote
from .engine import Engine, ROOT, POLICY, mj
from .train import encoder,train
from .wave import simulate

DIST = ROOT / "dist"
STUDENT = POLICY.with_name("student.npz")
HOST = "127.0.0.1:8765"
ORIGINS = {"http://"+HOST, "http://127.0.0.1:4173", "http://localhost:5173"}
lock = threading.Lock()

def number(payload,name,default,low,high):
    v=float(payload.get(name,default))
    if not math.isfinite(v) or not low<=v<=high:
        raise ValueError(name)
    return v

class Lab:
    def __init__(self):
        self.engine=Engine()
        self.encode=encoder()
        self.signature=hashlib.sha256(POLICY.read_bytes()).hexdigest()
        self.weights=self.report=None
        if STUDENT.is_file():
            with np.load(STUDENT,allow_pickle=False) as data:
                if str(data["signature"])==self.signature:
                    self.weights=data["weights"]
                    self.report=json.loads(str(data["report"]))

    def infer(self,obs):
        return self.encode(obs)@self.weights

    def inspect_weights(self, p):
        if self.weights is None:
            raise ValueError("Prima addestra uno studente nel laboratorio.")
        joint = int(number(p, "joint", 3, 0, 23))
        demo = []
        self.engine.rollout(.45, seconds=4, collect=demo)
        obs, action = demo[185]
        features = self.encode(obs)
        weights = self.weights[:, joint]
        return dict(names=self.engine.names, joint=joint, features=features.tolist(),
                    weights=weights.tolist(), teacher=float(action[joint]),
                    prediction=float(features @ weights), home=float(self.engine.home[joint]),
                    scale=float(self.engine.scale[joint]), report=self.report)

    def request(self,p):
        mode=p.get("mode","expert")
        if mode not in ("free","pose","expert","student"):
            raise ValueError("mode")
        if p.get("fit") is True:
            count=int(number(p,"count",3,1,5))
            reg=number(p,"reg",.001,.0001,10)
            weights,report=train(self.engine,self.encode,count,reg)
            report.update(count=count,reg=reg)
            tmp=STUDENT.with_suffix(".tmp.npz")
            np.savez(tmp,weights=weights,signature=self.signature,report=json.dumps(report))
            tmp.replace(STUDENT)
            self.weights,self.report=weights,report
            mode="student"
        if mode=="student" and self.weights is None:
            raise ValueError("Addestra prima lo studente")
        frames=self.engine.rollout(speed=number(p,"speed",.45,0,1),mode=mode,
            friction=number(p,"friction",1,.05,1.5),gravity=number(p,"gravity",9.81,0,15),
            push=number(p,"push",0,-180,180),delay=int(number(p,"delay",0,0,6)),actor=self.infer)
        e=self.engine
        return dict(version=mj.__version__,mode=mode,frames=frames,names=e.names,
                    home=e.home.tolist(),scale=e.scale.tolist(),kp=e.kp.tolist(),kd=e.kd.tolist(),
                    report=self.report,weight=float(e.m.body_mass.sum()))

class Handler(BaseHTTPRequestHandler):
    def send(self,status,data=b"",mime="application/json"):
        self.send_response(status)
        self.send_header("Content-Type",mime)
        self.send_header("Content-Length",str(len(data)))
        self.send_header("X-Frame-Options","DENY")
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        origin=self.headers.get("Origin")
        # The standalone HTML may check readiness, but cannot call the simulation API.
        if self.path=="/api/health" and origin=="null":
            self.send_header("Access-Control-Allow-Origin","null")
        if origin in ORIGINS and self.path in ("/api/episode","/api/wave"):
            self.send_header("Access-Control-Allow-Origin",origin)
            self.send_header("Access-Control-Allow-Methods","POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers","Content-Type")
        self.end_headers()
        if data:
            self.wfile.write(data)

    def do_GET(self):
        path=unquote(urlsplit(self.path).path)
        if self.headers.get("Host")==HOST and self.path=="/api/health":
            return self.send(200,b'{"service":"kinetica","ready":true}')
        if self.headers.get("Host")!=HOST or not (path=="/" or path.startswith("/assets/")):
            return self.send(404)
        file=(DIST / (path.lstrip("/") or "index.html")).resolve()
        if not file.is_relative_to(DIST) or not file.is_file():
            return self.send(404)
        mime={".js":"application/javascript",".css":"text/css",".html":"text/html; charset=utf-8"}
        self.send(200,file.read_bytes(),mime.get(file.suffix,mimetypes.guess_type(file)[0] or "application/octet-stream"))

    def do_OPTIONS(self):
        self.send(204)

    def do_POST(self):
        if (self.path not in ("/api/episode","/api/weights","/api/wave") or self.headers.get("Host")!=HOST or
            self.headers.get("Origin") not in ORIGINS or self.headers.get_content_type()!="application/json"):
            return self.send(403)
        if not lock.acquire(False):
            return self.send(409,b'{"error":"Calcolo in corso. Riprova tra poco."}')
        try:
            n=int(self.headers.get("Content-Length",0))
            if not 0<n<=2048:
                raise ValueError("dimensione richiesta")
            p=json.loads(self.rfile.read(n))
            if not isinstance(p,dict):
                raise ValueError("formato")
            if self.path=="/api/wave":
                case = p.get("case", "D")
                if case not in ("A","B","C","D","E"):
                    raise ValueError("Prova sconosciuta")
                result = simulate(case, cmd=int(number(p,"cmd",0,0,6)),
                                  state=int(number(p,"state",0,0,6)),
                                  load=number(p,"load",0,0,2),
                                  mass=number(p,"mass",1,.9,1.2),
                                  kp=number(p,"kp",1,.7,1.15),
                                  kd=number(p,"kd",1,.7,1.15),
                                  friction=number(p,"friction",1,.2,1.5))
            elif self.path=="/api/weights":
                if self.headers.get("Origin")!="http://"+HOST:
                    return self.send(403)
                result=lab.inspect_weights(p)
            else:
                result=lab.request(p)
            payload=json.dumps(result,allow_nan=False,separators=(",",":")).encode()
        except OSError:
            return self.send(503,b'{"error":"Archivio locale non disponibile"}')
        except (ValueError,TypeError) as err:
            return self.send(400,json.dumps({"error":str(err)}).encode())
        finally:
            lock.release()
        self.send(200,payload)

if __name__=="__main__":
    lab=Lab()
    server=ThreadingHTTPServer(("127.0.0.1",8765),Handler)
    print("Kinetica · http://"+HOST+"/#mujoco",flush=True)
    if "--open" in sys.argv:
        webbrowser.open("http://"+HOST+"/#mujoco")
    server.serve_forever()
