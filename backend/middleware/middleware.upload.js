import multer from 'multer';

const storage = multer.memoryStorage();

function imageFileFilter(req, file, cb) {
  if (file.mimetype && file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed.'), false);
  }
}

function mediaFileFilter(req, file, cb) {
  if (
    file.mimetype &&
    (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/'))
  ) {
    cb(null, true);
  } else {
    cb(new Error('Only image or video files are allowed.'), false);
  }
}

export const uploadImage = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

export const uploadMedia = multer({
  storage,
  fileFilter: mediaFileFilter,
  limits: {
    fileSize: 30 * 1024 * 1024, // 30MB for short reel clips
  },
});
