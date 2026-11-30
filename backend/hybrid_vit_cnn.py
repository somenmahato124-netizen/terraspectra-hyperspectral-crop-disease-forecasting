import torch
import torch.nn as nn
from vit_attention import SpectralViTEncoder


class Hybrid3DCNNViT(nn.Module):
    """
    Dual-Branch Hybrid 3D-CNN + Vision Transformer (ViT) Architecture.
    Branch 1 (3D-CNN): Captures local spatial-spectral canopy patterns.
    Branch 2 (ViT): Captures global cross-band attention across the patch.
    """

    def __init__(
        self,
        in_bands: int = 15,
        patch_size: int = 11,
        num_classes: int = 2,
        vit_dim: int = 64
    ):
        super().__init__()

        # Branch 1: Local 3D-CNN Feature Extractor
        self.local_cnn = nn.Sequential(
            nn.Conv3d(1, 8, kernel_size=(5, 3, 3), padding=(0, 1, 1)),
            nn.BatchNorm3d(8),
            nn.ReLU(inplace=True),
            nn.Conv3d(8, 16, kernel_size=(3, 3, 3), padding=(0, 1, 1)),
            nn.BatchNorm3d(16),
            nn.ReLU(inplace=True),
            nn.AdaptiveAvgPool3d((1, 3, 3)),
            nn.Flatten()
        )
        cnn_out_dim = 16 * 1 * 3 * 3  # 144

        # Branch 2: Global Spectral-Spatial Vision Transformer
        self.global_vit = SpectralViTEncoder(
            in_bands=in_bands,
            patch_size=patch_size,
            embed_dim=vit_dim,
            num_heads=4,
            num_layers=2,
            dropout=0.1
        )

        # Feature Fusion & Classification Head
        fused_dim = cnn_out_dim + vit_dim  # 144 + 64 = 208
        self.fusion_head = nn.Sequential(
            nn.Linear(fused_dim, 128),
            nn.LayerNorm(128),
            nn.GELU(),
            nn.Dropout(p=0.3),
            nn.Linear(128, num_classes)
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        local_features = self.local_cnn(x)
        global_features = self.global_vit(x)
        fused = torch.cat((local_features, global_features), dim=1)
        return self.fusion_head(fused)


def summarize_hybrid_model(model: nn.Module) -> dict:
    total_params = sum(p.numel() for p in model.parameters())
    trainable_params = sum(p.numel() for p in model.parameters() if p.requires_grad)
    return {
        "architecture": "Hybrid-3DCNN-ViT-Fusion",
        "total_params": total_params,
        "trainable_params": trainable_params
    }


if __name__ == "__main__":
    model = Hybrid3DCNNViT(in_bands=15, patch_size=11, num_classes=2, vit_dim=64)
    sample_batch = torch.randn(8, 1, 15, 11, 11)
    logits = model(sample_batch)
    probs = torch.softmax(logits, dim=1)
    stats = summarize_hybrid_model(model)

    print("🚀 Hybrid 3D-CNN + ViT Fusion Model Initialized:")
    print(f"   • Architecture         : {stats['architecture']}")
    print(f"   • Input Batch Shape    : {tuple(sample_batch.shape)}")
    print(f"   • Output Logits Shape  : {tuple(logits.shape)}")
    print(f"   • Trainable Parameters : {stats['trainable_params']:,}")
    print(f"   • Sample Risk Probs    : {probs[0].detach().numpy().round(4)}")