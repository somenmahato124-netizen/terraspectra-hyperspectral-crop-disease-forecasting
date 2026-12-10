from typing import List, Tuple
import numpy as np


class HyperspectralRasterTiler:
    """
    Slices high-resolution hyperspectral cubes (Bands, H, W) into overlapping
    spatial tiles for memory-safe batch inference and reconstructs full probability maps.
    """

    def __init__(self, tile_size: int = 32, overlap: int = 8):
        if overlap >= tile_size:
            raise ValueError("overlap must be strictly smaller than tile_size")
        self.tile_size = tile_size
        self.overlap = overlap
        self.stride = tile_size - overlap

    def slice_cube(self, cube: np.ndarray) -> List[Tuple[Tuple[int, int], np.ndarray]]:
        """
        Splits a (Bands, H, W) array into ((row_start, col_start), tile_array) tuples.
        """
        bands, height, width = cube.shape
        tiles = []

        for r in range(0, height, self.stride):
            for c in range(0, width, self.stride):
                r_end = min(r + self.tile_size, height)
                c_end = min(c + self.tile_size, width)
                tile = cube[:, r:r_end, c:c_end]

                # Pad edge tiles to uniform (Bands, tile_size, tile_size)
                pad_h = self.tile_size - tile.shape[1]
                pad_w = self.tile_size - tile.shape[2]
                if pad_h > 0 or pad_w > 0:
                    tile = np.pad(tile, ((0, 0), (0, pad_h), (0, pad_w)), mode="reflect")

                tiles.append(((r, c), tile))
        return tiles

    def stitch_predictions(
        self,
        tile_preds: List[Tuple[Tuple[int, int], np.ndarray]],
        output_shape: Tuple[int, int]
    ) -> np.ndarray:
        """
        Blends overlapping 2D tile probability predictions back into (H, W).
        """
        height, width = output_shape
        prob_accum = np.zeros((height, width), dtype=np.float32)
        weight_accum = np.zeros((height, width), dtype=np.float32)

        for (r, c), pred_tile in tile_preds:
            r_end = min(r + self.tile_size, height)
            c_end = min(c + self.tile_size, width)
            valid_h = r_end - r
            valid_w = c_end - c

            prob_accum[r:r_end, c:c_end] += pred_tile[:valid_h, :valid_w]
            weight_accum[r:r_end, c:c_end] += 1.0

        return prob_accum / np.maximum(weight_accum, 1.0)


if __name__ == "__main__":
    dummy_cube = np.random.rand(15, 100, 100).astype(np.float32)
    tiler = HyperspectralRasterTiler(tile_size=32, overlap=8)
    tiles = tiler.slice_cube(dummy_cube)
    mock_preds = [(coord, np.mean(tile, axis=0)) for coord, tile in tiles]
    stitched = tiler.stitch_predictions(mock_preds, (100, 100))

    print(f"🧩 Sliced (15, 100, 100) into {len(tiles)} overlapping tiles -> Stitched shape: {stitched.shape}")