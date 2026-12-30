package com.toeicpilot.learning.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "lessons")
public class Lesson {

    @Id
    private UUID id;

    @Column(name = "course_id", nullable = false)
    private UUID courseId;

    @Column(nullable = false)
    private String title;

    @Column(name = "skill_type", nullable = false, length = 16)
    private String skillType; // READING | LISTENING

    @Column(name = "toeic_part", nullable = false)
    private short toeicPart;

    @Column(name = "content_markdown", columnDefinition = "TEXT")
    private String contentMarkdown;

    @Column(name = "audio_storage_key", length = 512)
    private String audioStorageKey;

    @Column(name = "order_index", nullable = false)
    private int orderIndex = 0;

    @PrePersist
    void onCreate() {
        if (id == null) id = UUID.randomUUID();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getCourseId() { return courseId; }
    public void setCourseId(UUID courseId) { this.courseId = courseId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getSkillType() { return skillType; }
    public void setSkillType(String skillType) { this.skillType = skillType; }

    public short getToeicPart() { return toeicPart; }
    public void setToeicPart(short toeicPart) { this.toeicPart = toeicPart; }

    public String getContentMarkdown() { return contentMarkdown; }
    public void setContentMarkdown(String contentMarkdown) { this.contentMarkdown = contentMarkdown; }

    public String getAudioStorageKey() { return audioStorageKey; }
    public void setAudioStorageKey(String audioStorageKey) { this.audioStorageKey = audioStorageKey; }

    public int getOrderIndex() { return orderIndex; }
    public void setOrderIndex(int orderIndex) { this.orderIndex = orderIndex; }
}

