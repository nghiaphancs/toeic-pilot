package com.toeicpilot.assessment.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "question_groups")
public class QuestionGroup {

    @Id
    private UUID id;

    @Column(name = "toeic_part", nullable = false)
    private short toeicPart;

    @Column(name = "passage_text", columnDefinition = "TEXT")
    private String passageText;

    @Column(name = "audio_storage_key", length = 512)
    private String audioStorageKey;

    @Column(name = "image_storage_key", length = 512)
    private String imageStorageKey;

    @Column(name = "source_type", nullable = false, length = 32)
    private String sourceType = "OFFICIAL"; // OFFICIAL | AI_GENERATED

    @Column(name = "approval_status", nullable = false, length = 32)
    private String approvalStatus = "APPROVED"; // DRAFT | APPROVED | REJECTED

    @Column(name = "created_by")
    private UUID createdBy;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (id == null) id = UUID.randomUUID();
        if (createdAt == null) createdAt = Instant.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public short getToeicPart() { return toeicPart; }
    public void setToeicPart(short toeicPart) { this.toeicPart = toeicPart; }

    public String getPassageText() { return passageText; }
    public void setPassageText(String passageText) { this.passageText = passageText; }

    public String getAudioStorageKey() { return audioStorageKey; }
    public void setAudioStorageKey(String audioStorageKey) { this.audioStorageKey = audioStorageKey; }

    public String getImageStorageKey() { return imageStorageKey; }
    public void setImageStorageKey(String imageStorageKey) { this.imageStorageKey = imageStorageKey; }

    public String getSourceType() { return sourceType; }
    public void setSourceType(String sourceType) { this.sourceType = sourceType; }

    public String getApprovalStatus() { return approvalStatus; }
    public void setApprovalStatus(String approvalStatus) { this.approvalStatus = approvalStatus; }

    public UUID getCreatedBy() { return createdBy; }
    public void setCreatedBy(UUID createdBy) { this.createdBy = createdBy; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

