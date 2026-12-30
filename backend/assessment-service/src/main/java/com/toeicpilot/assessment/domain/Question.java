package com.toeicpilot.assessment.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "questions")
public class Question {

    @Id
    private UUID id;

    @Column(name = "group_id")
    private UUID groupId;

    @Column(name = "toeic_part", nullable = false)
    private short toeicPart;

    @Column(name = "question_text", columnDefinition = "TEXT")
    private String questionText;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "options_json", nullable = false, columnDefinition = "jsonb")
    private Map<String, String> optionsJson;

    @Column(name = "correct_option", nullable = false, length = 8)
    private String correctOption;

    @Column(columnDefinition = "TEXT")
    private String explanation;

    @Column(nullable = false)
    private double difficulty = 0.5;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "tags_json", nullable = false, columnDefinition = "jsonb")
    private List<String> tagsJson = List.of();

    @PrePersist
    void onCreate() {
        if (id == null) id = UUID.randomUUID();
        if (tagsJson == null) tagsJson = List.of();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getGroupId() { return groupId; }
    public void setGroupId(UUID groupId) { this.groupId = groupId; }

    public short getToeicPart() { return toeicPart; }
    public void setToeicPart(short toeicPart) { this.toeicPart = toeicPart; }

    public String getQuestionText() { return questionText; }
    public void setQuestionText(String questionText) { this.questionText = questionText; }

    public Map<String, String> getOptionsJson() { return optionsJson; }
    public void setOptionsJson(Map<String, String> optionsJson) { this.optionsJson = optionsJson; }

    public String getCorrectOption() { return correctOption; }
    public void setCorrectOption(String correctOption) { this.correctOption = correctOption; }

    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }

    public double getDifficulty() { return difficulty; }
    public void setDifficulty(double difficulty) { this.difficulty = difficulty; }

    public List<String> getTagsJson() { return tagsJson; }
    public void setTagsJson(List<String> tagsJson) { this.tagsJson = tagsJson; }
}

