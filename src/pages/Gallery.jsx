import { useState } from 'react'
import styles from './Gallery.module.css'

const galleryFiles = import.meta.glob('../data/gallery/*/*.{jpg,jpeg,JPG,JPEG}', {
  eager: true,
  query: '?url',
  import: 'default',
})

const palette = ['#e3b341', '#3fb950', '#58a6ff', '#8957e5', '#db61a2', '#39c5cf']

function prettify(value) {
  return value
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase())
}

const albums = Object.entries(galleryFiles).reduce((result, [path, src]) => {
  const match = path.match(/\.\.\/data\/gallery\/([^/]+)\/([^/]+)$/)
  if (!match) return result

  const [, folder, filename] = match
  let album = result.find(item => item.id === folder)
  if (!album) {
    album = {
      id: folder,
      title: prettify(folder),
      sub: 'Galería del club',
      color: palette[result.length % palette.length],
      photos: [],
    }
    result.push(album)
  }

  album.photos.push({ src, caption: prettify(filename) })
  return result
}, [])

function Lightbox({ album, onClose }) {
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  if (!album) return null

  return (
    <div className={styles.lbOverlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.lbPanel}>
        <div className={styles.lbBar}>
          <div>
            <span className={styles.lbTitle}>{album.title}</span>
            <span className={styles.lbSub}>{album.sub}</span>
          </div>
          <button className={styles.lbClose} onClick={onClose}>✕ Cerrar</button>
        </div>
        <div className={styles.lbBody}>
          <div className={styles.photoGrid}>
            {album.photos.map((photo, i) => (
              <button key={photo.src} className={styles.photoCell} onClick={() => setSelectedPhoto(photo)}>
                <div className={styles.photoEmoji}>
                  <img src={photo.src} alt={photo.caption} />
                </div>
                <p className={styles.photoCaption}>{photo.caption}</p>
              </button>
            ))}
          </div>
        </div>
        {selectedPhoto && (
          <div className={styles.photoPreview} onClick={() => setSelectedPhoto(null)}>
            <div className={styles.photoPreviewContent} onClick={e => e.stopPropagation()}>
              <img className={styles.photoPreviewImage} src={selectedPhoto.src} alt={selectedPhoto.caption} />
              <p className={styles.photoPreviewCaption}>{selectedPhoto.caption}</p>
              <button className={styles.lbClose} onClick={() => setSelectedPhoto(null)}>✕ Cerrar</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function Gallery() {
  const [openAlbum, setOpenAlbum] = useState(null)
  const album = albums.find(item => item.id === openAlbum)

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <p className={styles.eyebrow}>// galería</p>
        <h1>Momentos del <em>club</em></h1>
        <p>Álbumes de competencias, eventos y entrenamientos. Haz clic para explorar.</p>
      </div>

      {albums.length > 0 ? (
        <div className={styles.albumGrid}>
          {albums.map(albumItem => (
            <button key={albumItem.id} className={styles.albumCard}
              style={{ '--ac': albumItem.color }} onClick={() => setOpenAlbum(albumItem.id)}>
              <div className={styles.thumb}>
                {albumItem.photos.slice(0, 4).map((photo, i) => (
                  <div key={photo.src} className={`${styles.thumbCell} ${i === 0 ? styles.thumbMain : ''}`}>
                    <img src={photo.src} alt="" />
                  </div>
                ))}
              </div>
              <div className={styles.albumInfo}>
                <span className={styles.albumTitle}>{albumItem.title}</span>
                <span className={styles.albumSub}>{albumItem.sub}</span>
                <span className={styles.albumCount}>{albumItem.photos.length} foto{albumItem.photos.length !== 1 ? 's' : ''}</span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className={styles.emptyGallery}>
          Agrega carpetas con archivos <code>.jpg</code> en <code>src/data/gallery</code> para crear álbumes.
        </div>
      )}

      {openAlbum && <Lightbox album={album} onClose={() => setOpenAlbum(null)} />}
    </div>
  )
}
