"""Regenerate central dome correspondences. Run from the project root with OpenCV and NumPy."""
import cv2 as cv,numpy as np
cv.setNumThreads(1)
sift=cv.SIFT_create(contrastThreshold=.016,edgeThreshold=13)
def points(p,sigma):
 img=cv.imread('public/'+p+'.jpg',0)
 a,b=sift.detectAndCompute(cv.resize(img,None,fx=sigma,fy=sigma,interpolation=cv.INTER_CUBIC),None)
 return np.array([v.pt for v in a])/sigma,b
a,b=points('art/2471',2)
for k in ['101555464','71634267']:
 c,d=points('rooms/s618_'+k,1)
 m=cv.BFMatcher().knnMatch(b,d,k=2)
 keep=[u for u,v in m if u.distance<.78*v.distance]
 A=a[[u.queryIdx for u in keep]];B=c[[u.trainIdx for u in keep]]
 H,z=cv.findHomography(A,B,cv.RANSAC,6)
 print(k,len(keep),z.sum(),H)
 dif=cv.perspectiveTransform(A.reshape(1,-1,2),H)[0]-B
 r=np.linalg.norm(A-[291.17,324],axis=1)
 for t in range(60,211,25):
  ok=(r<t+25)&(r>=t)&(np.linalg.norm(dif,axis=1)<20)
  print(t,ok.sum(),np.median(np.linalg.norm(dif[ok],axis=1)))
 print('center',cv.perspectiveTransform(np.float32([[[291.17,324]]]),H))

